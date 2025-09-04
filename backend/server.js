import express from "express";

const app = express();
const PORT = 5000;

const ORTHANC_URL = process.env.ORTHANC_URL || "http://orthanc:8042";

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.post("/patient", async (req, res) => {
  const patientId = req.body.text?.trim();

  if (!patientId) {
    const errorResp = {
      response_type: "ephemeral",
      text: "⚠️ Usage: /patient <PatientID>",
    };
    console.log("Response:", errorResp);
    return res.json(errorResp);
  }

  try {
    // Call Orthanc REST API /tools/find
    const response = await fetch(`${ORTHANC_URL}/tools/find`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        Level: "Study",
        Query: { PatientID: patientId },
        Expand: true,
      }),
    });

    const studies = await response.json();
    console.log("Orthanc response:", studies);

    if (!Array.isArray(studies) || studies.length === 0) {
      const noResp = {
        response_type: "in_channel",
        text: `❌ No studies found for patient **${patientId}**`,
      };
      console.log("Response:", noResp);
      return res.json(noResp);
    }

    // Pick the first study's StudyInstanceUID
    const firstStudyUID = studies[0]?.MainDicomTags?.StudyInstanceUID;

    if (!firstStudyUID) {
      const noUIDResp = {
        response_type: "in_channel",
        text: `❌ No StudyInstanceUID found for patient **${patientId}**`,
      };
      console.log("Response:", noUIDResp);
      return res.json(noUIDResp);
    }

    const explorerLink = `http://localhost:8042/stone-webviewer/index.html?study=1.2.276.0.7230010.3.1.2.842162789.1.1756942623.642157`;
    const reply = {
      response_type: "in_channel",
      text: `🔗 Viewer link for patient **${patientId}**: ${explorerLink}`,
    };

    console.log("Response:", reply);
    return res.json(reply);
  } catch (err) {
    const errResp = {
      response_type: "ephemeral",
      text: `❌ Error querying Orthanc: ${err.message}`,
    };
    console.error(err);
    return res.json(errResp);
  }
});

app.listen(PORT, () =>
  console.log(`Backend running on http://0.0.0.0:${PORT}`)
);
