import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { SmtpClient } from "https://deno.land/x/smtp@v0.7.0/mod.ts";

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

const handler = async (req: Request): Promise<Response> => {
  console.log("Contact form submission received");
  
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const formData: ContactFormData = await req.json();
    console.log("Form data:", { name: formData.name, email: formData.email });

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

    // Store in database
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

    console.log("Submission stored:", submission.id);

    // Try to send email notification
    let emailSent = false;
    const smtpPassword = Deno.env.get("SMTP_PASSWORD");
    
    if (smtpPassword) {
      try {
        const client = new SmtpClient();
        
        await client.connectTLS({
          hostname: "mail.bushwineadventures.co.ke",
          port: 465,
          username: "safaris@bushwineadventures.co.ke",
          password: smtpPassword,
        });

        const htmlContent = `
          <h2>New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${formData.name}</p>
          <p><strong>Email:</strong> ${formData.email}</p>
          <p><strong>Phone:</strong> ${formData.phone || "Not provided"}</p>
          <p><strong>Package Interest:</strong> ${formData.package || "Not specified"}</p>
          <p><strong>Message:</strong></p>
          <p>${formData.message.replace(/\n/g, "<br>")}</p>
          <hr>
          <p><em>This submission has been saved to the admin panel.</em></p>
        `;

        await client.send({
          from: "noreply@bushwineadventures.co.ke",
          to: "safaris@bushwineadventures.co.ke",
          subject: `New Inquiry from ${formData.name}`,
          content: htmlContent,
          html: htmlContent,
        });

        await client.close();
        emailSent = true;
        console.log("Email sent successfully");
      } catch (emailError) {
        console.error("Email sending failed:", emailError);
        // Continue - we still saved to database
      }
    } else {
      console.log("SMTP_PASSWORD not configured - skipping email");
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Thank you for your inquiry! We'll get back to you soon.",
        emailSent 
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
