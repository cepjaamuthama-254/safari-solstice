import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  package?: string;
  message: string;
}

// SMTP Configuration
const SMTP_HOST = "mail.bushwineadventures.co.ke";
const SMTP_PORT = 465;
const SMTP_USER = "safaris@bushwineadventures.co.ke";
const FROM_EMAIL = "safaris@bushwineadventures.co.ke";
const TO_EMAIL = "safaris@bushwineadventures.co.ke";

async function sendEmailViaSMTP(
  smtpPassword: string,
  subject: string,
  htmlContent: string,
  fromName: string
): Promise<boolean> {
  try {
    // Use native Deno TLS connection for SMTP
    const conn = await Deno.connectTls({
      hostname: SMTP_HOST,
      port: SMTP_PORT,
    });

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const readResponse = async (): Promise<string> => {
      const buffer = new Uint8Array(1024);
      const n = await conn.read(buffer);
      if (n === null) return "";
      return decoder.decode(buffer.subarray(0, n));
    };

    const sendCommand = async (cmd: string): Promise<string> => {
      await conn.write(encoder.encode(cmd + "\r\n"));
      return await readResponse();
    };

    // Read initial greeting
    let response = await readResponse();
    console.log("SMTP greeting:", response);

    // EHLO
    response = await sendCommand(`EHLO ${SMTP_HOST}`);
    console.log("EHLO response:", response);

    // AUTH LOGIN
    response = await sendCommand("AUTH LOGIN");
    console.log("AUTH response:", response);

    // Send username (base64 encoded)
    const usernameB64 = btoa(SMTP_USER);
    response = await sendCommand(usernameB64);
    console.log("Username response:", response);

    // Send password (base64 encoded)
    const passwordB64 = btoa(smtpPassword);
    response = await sendCommand(passwordB64);
    console.log("Password response:", response.substring(0, 50));

    if (!response.includes("235")) {
      console.error("SMTP authentication failed");
      conn.close();
      return false;
    }

    // MAIL FROM
    response = await sendCommand(`MAIL FROM:<${FROM_EMAIL}>`);
    console.log("MAIL FROM response:", response);

    // RCPT TO
    response = await sendCommand(`RCPT TO:<${TO_EMAIL}>`);
    console.log("RCPT TO response:", response);

    // DATA
    response = await sendCommand("DATA");
    console.log("DATA response:", response);

    // Build email with headers
    const emailContent = [
      `From: "${fromName}" <${FROM_EMAIL}>`,
      `To: ${TO_EMAIL}`,
      `Subject: ${subject}`,
      `MIME-Version: 1.0`,
      `Content-Type: text/html; charset=UTF-8`,
      ``,
      htmlContent,
      `.`,
    ].join("\r\n");

    response = await sendCommand(emailContent);
    console.log("Email sent response:", response);

    // QUIT
    await sendCommand("QUIT");
    conn.close();

    return response.includes("250");
  } catch (error) {
    console.error("SMTP error:", error);
    return false;
  }
}

const handler = async (req: Request): Promise<Response> => {
  console.log("Contact form submission received");

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const formData: ContactFormData = await req.json();
    console.log("Form data received:", { name: formData.name, email: formData.email });

    // Validate required fields
    if (!formData.name || !formData.email || !formData.message) {
      console.error("Missing required fields");
      return new Response(
        JSON.stringify({ error: "Name, email, and message are required" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Store in database first
    const { data: submission, error: dbError } = await supabase
      .from("contact_submissions")
      .insert({
        name: formData.name,
        email: formData.email,
        phone: formData.phone || null,
        package: formData.package || null,
        message: formData.message,
        status: "new",
      })
      .select()
      .single();

    if (dbError) {
      console.error("Database error:", dbError);
      return new Response(
        JSON.stringify({ error: "Failed to store submission" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log("Submission stored in database:", submission.id);

    // Try to send email notification
    let emailSent = false;
    const smtpPassword = Deno.env.get("SMTP_PASSWORD");

    if (smtpPassword) {
      const subject = `New Inquiry from ${formData.name}`;
      const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #2d5016; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; background: #f9f9f9; }
    .field { margin-bottom: 15px; }
    .label { font-weight: bold; color: #2d5016; }
    .footer { padding: 15px; text-align: center; font-size: 12px; color: #666; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>New Contact Form Submission</h2>
    </div>
    <div class="content">
      <div class="field">
        <span class="label">Name:</span> ${formData.name}
      </div>
      <div class="field">
        <span class="label">Email:</span> <a href="mailto:${formData.email}">${formData.email}</a>
      </div>
      <div class="field">
        <span class="label">Phone:</span> ${formData.phone || "Not provided"}
      </div>
      <div class="field">
        <span class="label">Package Interest:</span> ${formData.package || "Not specified"}
      </div>
      <div class="field">
        <span class="label">Message:</span><br>
        ${formData.message.replace(/\n/g, "<br>")}
      </div>
    </div>
    <div class="footer">
      <p>This submission has been saved to the admin panel.</p>
      <p>Submission ID: ${submission.id}</p>
    </div>
  </div>
</body>
</html>`;

      emailSent = await sendEmailViaSMTP(
        smtpPassword,
        subject,
        htmlContent,
        "Bush & Wine Adventures"
      );
      
      if (emailSent) {
        console.log("Email sent successfully via SMTP");
      } else {
        console.log("Email sending failed, but submission is saved in database");
      }
    } else {
      console.log("SMTP_PASSWORD not configured - skipping email, submission saved to database");
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Thank you for your inquiry! We'll get back to you soon.",
        emailSent,
        submissionId: submission.id,
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error processing contact form:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
