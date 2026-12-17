const EVENT_TYPES = new Set(["explosion", "strike", "fire", "other"]);
const MAX_TEXT = {
  LikelyLocation: 200,
  DateTime: 40,
  Source: 500,
  Description: 2000,
};

function validateFields(input) {
  if (!input || typeof input !== "object") return null;

  const lat = Number(input.Latitude);
  const lng = Number(input.Longitude);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) return null;
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) return null;
  if (!EVENT_TYPES.has(input.EventType)) return null;

  const fields = { Latitude: lat, Longitude: lng, EventType: input.EventType };
  for (const [key, max] of Object.entries(MAX_TEXT)) {
    const value = input[key];
    if (value === undefined || value === null || value === "") continue;
    if (typeof value !== "string" || value.length > max) return null;
    fields[key] = value.trim();
  }
  if (!fields.LikelyLocation) return null;
  return fields;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const records = req.body?.records;
  if (!Array.isArray(records) || records.length !== 1) {
    return res.status(400).json({ error: "Expected exactly one record" });
  }
  const fields = validateFields(records[0]?.fields);
  if (!fields) {
    return res.status(400).json({ error: "Invalid record fields" });
  }

  const AIRTABLE_TOKEN = process.env.AIRTABLE_WRITE_TOKEN;
  const BASE_ID = process.env.AIRTABLE_BASE_ID;
  const TABLE_NAME = "Submissions";

  try {
    const response = await fetch(`https://api.airtable.com/v0/${BASE_ID}/${encodeURIComponent(TABLE_NAME)}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${AIRTABLE_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ records: [{ fields }] })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(JSON.stringify(data));
    }

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to submit record" });
  }
}
