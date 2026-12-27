// Creator contact endpoint for creators.fullstacks.us.
// Takes a form POST from the static contact form and sends it as an email
// through the AgentMail API, from creators@fullstacks.us to itself, with the
// submitter's email as the reply-to.

const ALLOWED_ORIGINS = [
  "https://creators.fullstacks.us",
  "http://creators.fullstacks.us",
  "https://fullstackslife.github.io"
];
const INBOX_ID = "creators@fullstacks.us";
const SUBJECT = "New creator inquiry - creators.fullstacks.us";
const SEND_URL = "https://api.agentmail.to/v0/inboxes/" +
  encodeURIComponent(INBOX_ID) + "/messages/send";
const WANT_LABELS = {
  website: "Website help",
  clipping: "Permission to clip and share my content",
  both: "Both"
};
const MAX_MESSAGE_LENGTH = 5000;
const MAX_TOTAL_LENGTH = 10000;

function corsHeaders(request) {
  const origin = request.headers.get("origin") || "";
  const headers = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin"
  };
  if (ALLOWED_ORIGINS.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function reply(request, body, status) {
  return new Response(JSON.stringify(body), {
    status: status,
    headers: {
      ...corsHeaders(request),
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function clip(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

async function readSubmission(request) {
  const contentType = (request.headers.get("content-type") || "").toLowerCase();
  const values = {};
  if (contentType.includes("multipart/form-data") ||
      contentType.includes("application/x-www-form-urlencoded")) {
    const form = await request.formData();
    for (const [name, value] of form.entries()) {
      if (typeof value === "string") values[name] = value;
    }
    return values;
  }
  if (contentType.includes("application/json")) {
    const body = await request.json();
    if (body && typeof body === "object" && !Array.isArray(body)) {
      for (const [name, value] of Object.entries(body)) {
        if (typeof value === "string") values[name] = value;
      }
    }
    return values;
  }
  return null;
}

function buildEmailText(v, receivedAt) {
  return [
    "New creator inquiry from creators.fullstacks.us",
    "",
    "Name: " + v.name,
    "Email: " + v.email,
    "Page or channel: " + (v.link || "(left blank)"),
    "Wants: " + WANT_LABELS[v.interest],
    "",
    "Message:",
    v.message,
    "",
    "Submitted at: " + receivedAt
  ].join("\n");
}

export async function OPTIONS(request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

export async function GET(request) {
  return reply(request, {
    ok: true,
    service: "Creator inquiry contact form",
    method: "POST",
    fields: ["name", "email", "link", "interest", "message"]
  }, 200);
}

export async function POST(request) {
  let values;
  try {
    values = await readSubmission(request);
  } catch (failure) {
    return reply(request, { ok: false, error: "The form could not be read." }, 400);
  }
  if (!values) {
    return reply(request, {
      ok: false,
      error: "Send the form as JSON or multipart/form-data."
    }, 415);
  }
  const name = clip(values.name, 200);
  const email = clip(values.email, 254);
  const link = clip(values.link, 1000);
  const interest = clip(values.interest, 40);
  const message = clip(values.message, MAX_MESSAGE_LENGTH);

  if (!name) {
    return reply(request, { ok: false, error: "Please add your name." }, 400);
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return reply(request, { ok: false, error: "Please add a valid email address." }, 400);
  }
  if (!Object.prototype.hasOwnProperty.call(WANT_LABELS, interest)) {
    return reply(request, { ok: false, error: "Please pick what you want." }, 400);
  }
  if (!message) {
    return reply(request, { ok: false, error: "Please add a message." }, 400);
  }
  const total = [name, email, link, interest, message].reduce(function (sum, v) {
    return sum + v.length;
  }, 0);
  if (total > MAX_TOTAL_LENGTH) {
    return reply(request, { ok: false, error: "The message is too long." }, 413);
  }

  const apiKey = process.env.AGENTMAIL_API_KEY;
  if (!apiKey) {
    console.error("Creator contact: AGENTMAIL_API_KEY is not set.");
    return reply(request, {
      ok: false,
      error: "The message could not be sent. Try again."
    }, 500);
  }
  const receivedAt = new Date().toISOString();
  try {
    const response = await fetch(SEND_URL, {
      method: "POST",
      headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        to: [INBOX_ID],
        reply_to: [email],
        subject: SUBJECT,
        text: buildEmailText({ name, email, link, interest, message }, receivedAt)
      })
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error("Creator contact: AgentMail send failed:",
        response.status, detail.slice(0, 500));
      return reply(request, {
        ok: false,
        error: "The message could not be sent. Try again."
      }, 502);
    }
  } catch (failure) {
    console.error("Creator contact: AgentMail request failed:",
      failure && failure.message ? failure.message : failure);
    return reply(request, {
      ok: false,
      error: "The message could not be sent. Try again."
    }, 502);
  }
  return reply(request, { ok: true }, 200);
}
