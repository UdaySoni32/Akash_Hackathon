import { Router } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import twilio from "twilio";
import { db } from "./db";
import { alerts, logs } from "./db/schema";
import { desc } from "drizzle-orm";

const router = Router();

// Init Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "mock_key");
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

// Init Twilio
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// In-memory fallback storage
const memoryAlerts: any[] = [];
const memoryLogs: any[] = [];

// Helper to safely write to DB or fallback
const safeDbInsert = async (table: any, values: any) => {
  try {
    const result = await db.insert(table).values(values).returning();
    return result[0];
  } catch (error) {
    console.warn(`[DB WARN] Database write failed, using in-memory store. Error: ${(error as any).code}`);
    const mockRecord = { id: Math.random(), ...values, timestamp: new Date() };
    if (table === alerts) memoryAlerts.unshift(mockRecord);
    if (table === logs) memoryLogs.unshift(mockRecord);
    return mockRecord;
  }
};

// Helper for dispatch logic
const executeDispatch = async (serviceType: string, location: string) => {
  const messageBody = `AKSH DISPATCH: ${serviceType} | Loc: ${location}`;
  const voiceMessage = `Emergency Dispatch: ${serviceType} required at ${location}.`;
  const to = process.env.MY_PHONE_NUMBER || "";
  const from = process.env.TWILIO_PHONE_NUMBER || "";

  console.log(`[REFLEX ARC] Attempting dispatch to ${to} from ${from}...`);

  if (!to || !from) {
    console.warn("[REFLEX ARC] Missing Phone Numbers in .env, skipping real Twilio call.");
    return { sms: "Skipped", voice: "Skipped" };
  }

  try {
    const results = await Promise.allSettled([
      // SMS
      process.env.TWILIO_ACCOUNT_SID ? twilioClient.messages.create({
        body: messageBody,
        to,
        from,
      }) : Promise.resolve("Mock SMS Sent"),
      
      // Voice
      process.env.TWILIO_ACCOUNT_SID ? twilioClient.calls.create({
        twiml: `<Response><Say>${voiceMessage}</Say></Response>`,
        to,
        from,
      }) : Promise.resolve("Mock Call Sent")
    ]);
    console.log("[REFLEX ARC] Dispatch Signals Sent.");
    return results;
  } catch (error) {
    console.error("[REFLEX ARC] Twilio Error:", error);
    return { error };
  }
};

// Mocks for prototype
const MOCK_ANALYSIS = {
  type: "Traffic Accident",
  severity: "High",
  confidence: 0.98,
  description: "Vehicle collision detected at intersection.",
};

router.post("/analyze", async (req, res) => {
  try {
    const { image } = req.body;
    let result = MOCK_ANALYSIS;
    
    if (process.env.GEMINI_API_KEY && image) {
      try {
        const prompt = `Analyze this CCTV frame for emergency incidents (Accidents, Fire, Violence, Crowds). 
        Return ONLY valid JSON (no markdown formatting) with this structure: 
        { 
          "type": "Incident Type" (or "Normal" if safe), 
          "severity": "Critical" | "High" | "Medium" | "Low", 
          "confidence": number (0-1), 
          "description": "Brief tactical summary" 
        }`;
        
        const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
        
        const generatedContent = await model.generateContent([
          prompt, 
          { inlineData: { data: base64Data, mimeType: "image/jpeg" } }
        ]);
        
        const textResponse = generatedContent.response.text();
        const jsonStr = textResponse.replace(/```json/g, "").replace(/```/g, "").trim();
        result = JSON.parse(jsonStr);
      } catch (innerError) {
        console.error("Gemini AI Processing Error:", innerError);
        result = { ...MOCK_ANALYSIS, description: "AI Analysis Failed - System Fallback" };
      }
    }

    // Log thinking
    await safeDbInsert(logs, {
      content: `Analyzing frame... Detected: ${result.type} (${(result.confidence * 100).toFixed(1)}%)`,
    });

    // REFLEX ARC
    if (["Critical", "High"].includes(result.severity)) {
       const latOffset = (Math.random() - 0.5) * 0.05;
       const lngOffset = (Math.random() - 0.5) * 0.05;
       const location = "Camera Feed #01 (Auto-Detected)";
       
       // 1. Trigger Dispatch FIRST (Priority)
       console.log("CRITICAL THREAT DETECTED - INITIATING REFLEX ARC");
       executeDispatch(result.type, location); // Fire and forget to not block response
       
       // 2. Then Log
       await safeDbInsert(alerts, {
         type: result.type,
         severity: result.severity,
         location_name: location,
         lat: (17.3850 + latOffset).toString(),
         lng: (78.4867 + lngOffset).toString(),
         status: "Auto-Dispatched",
       });
       
       await safeDbInsert(logs, {
         content: `REFLEX ARC ACTIVE: Dispatched units to ${location}`,
       });
    }

    res.json(result);
  } catch (error) {
    console.error("Analysis Error:", error);
    res.status(500).json({ error: "Analysis failed" });
  }
});

router.post("/dispatch", async (req, res) => {
  try {
    const { serviceType, location } = req.body;

    const results = await executeDispatch(serviceType, location);

    const alert = await safeDbInsert(alerts, {
      type: serviceType,
      severity: "Critical",
      location_name: location,
      lat: "17.3850",
      lng: "78.4867",
      status: "Dispatched",
    });

    await safeDbInsert(logs, {
      content: `DISPATCH INITIATED: ${serviceType} to ${location}.`,
    });

    res.json({ success: true, results, alert });
  } catch (error) {
    console.error("Dispatch Error:", error);
    res.status(500).json({ error: "Dispatch failed" });
  }
});

router.get("/alerts", async (req, res) => {
  try {
    const allAlerts = await db.select().from(alerts).orderBy(desc(alerts.timestamp));
    res.json(allAlerts);
  } catch (error) {
    // Return in-memory alerts if DB fails
    res.json(memoryAlerts);
  }
});

router.get("/logs", async (req, res) => {
  try {
    const allLogs = await db.select().from(logs).orderBy(desc(logs.timestamp)).limit(50);
    res.json(allLogs);
  } catch (error) {
    // Return in-memory logs if DB fails
    res.json(memoryLogs);
  }
});

export default router;
