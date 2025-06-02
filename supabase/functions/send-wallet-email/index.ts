
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface EmailRequest {
  email: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  transactionId?: string;
}

const createDepositEmailHTML = (amount: number) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Deposit Successful!</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh;">
  <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <!-- Header -->
    <div style="text-align: center; margin-bottom: 40px;">
      <div style="background: white; width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 32px rgba(0,0,0,0.1);">
        <div style="font-size: 40px;">✅</div>
      </div>
      <h1 style="color: white; margin: 0; font-size: 32px; font-weight: 700;">Deposit Successful!</h1>
    </div>

    <!-- Main Card -->
    <div style="background: white; border-radius: 24px; padding: 40px; box-shadow: 0 16px 64px rgba(0,0,0,0.1); text-align: center;">
      <!-- Success Animation -->
      <div style="margin-bottom: 30px;">
        <div style="background: linear-gradient(135deg, #4CAF50, #45a049); width: 120px; height: 120px; border-radius: 50%; margin: 0 auto; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden;">
          <div style="color: white; font-size: 60px; font-weight: bold;">₿</div>
          <div style="position: absolute; top: -50%; left: -50%; width: 200%; height: 200%; background: radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%); animation: pulse 2s infinite;"></div>
        </div>
      </div>

      <!-- Celebration -->
      <div style="font-size: 40px; margin-bottom: 20px;">🎉 🎊 🎉</div>
      
      <h2 style="color: #333; margin: 0 0 20px 0; font-size: 28px; font-weight: 600;">Congratulations!</h2>
      
      <p style="color: #666; font-size: 18px; margin: 0 0 30px 0; line-height: 1.5;">Your deposit has been successfully processed and added to your Royal Wallet!</p>

      <!-- Amount Display -->
      <div style="background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 16px; padding: 24px; margin: 30px 0; color: white;">
        <div style="font-size: 14px; opacity: 0.9; margin-bottom: 8px;">Amount Deposited</div>
        <div style="font-size: 36px; font-weight: 700;">₿ ${amount.toFixed(8)}</div>
        <div style="font-size: 14px; opacity: 0.9; margin-top: 8px;">≈ $${(amount * 50000).toLocaleString()} USD</div>
      </div>

      <!-- Status -->
      <div style="background: #f8f9fa; border-radius: 12px; padding: 20px; margin: 20px 0; border-left: 4px solid #4CAF50;">
        <div style="display: flex; align-items: center; justify-content: center; gap: 10px;">
          <span style="color: #4CAF50; font-size: 20px;">✓</span>
          <span style="color: #333; font-weight: 600;">Transaction Completed</span>
        </div>
      </div>

      <!-- Action Button -->
      <div style="margin: 30px 0;">
        <a href="https://djiiamcdhasddnbexcgh.lovable.app" style="display: inline-block; background: linear-gradient(135deg, #667eea, #764ba2); color: white; text-decoration: none; padding: 16px 32px; border-radius: 12px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 16px rgba(102, 126, 234, 0.3);">
          Continue Playing 🎮
        </a>
      </div>

      <!-- Footer Message -->
      <p style="color: #888; font-size: 14px; margin: 20px 0 0 0;">Thank you for choosing Royal Stake. Start playing and win big! 🚀</p>
    </div>

    <!-- Footer -->
    <div style="text-align: center; margin-top: 30px;">
      <p style="color: rgba(255,255,255,0.8); font-size: 14px; margin: 0;">Royal Stake - Where Champions Play</p>
    </div>
  </div>
</body>
</html>
`;

const createWithdrawalEmailHTML = (amount: number) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Withdrawal Processed!</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); min-height: 100vh;">
  <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <!-- Header -->
    <div style="text-align: center; margin-bottom: 40px;">
      <div style="background: white; width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 32px rgba(0,0,0,0.1);">
        <div style="font-size: 40px;">💸</div>
      </div>
      <h1 style="color: white; margin: 0; font-size: 32px; font-weight: 700;">Withdrawal Processed!</h1>
    </div>

    <!-- Main Card -->
    <div style="background: white; border-radius: 24px; padding: 40px; box-shadow: 0 16px 64px rgba(0,0,0,0.1); text-align: center;">
      <!-- Success Animation -->
      <div style="margin-bottom: 30px;">
        <div style="background: linear-gradient(135deg, #11998e, #38ef7d); width: 120px; height: 120px; border-radius: 50%; margin: 0 auto; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden;">
          <div style="color: white; font-size: 40px;">🏦</div>
          <div style="position: absolute; top: -50%; left: -50%; width: 200%; height: 200%; background: radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%); animation: pulse 2s infinite;"></div>
        </div>
      </div>

      <!-- Celebration -->
      <div style="font-size: 40px; margin-bottom: 20px;">🎊 💰 🎊</div>
      
      <h2 style="color: #333; margin: 0 0 20px 0; font-size: 28px; font-weight: 600;">Money on the Way!</h2>
      
      <p style="color: #666; font-size: 18px; margin: 0 0 30px 0; line-height: 1.5;">Your withdrawal has been successfully processed and is heading to your bank account!</p>

      <!-- Amount Display -->
      <div style="background: linear-gradient(135deg, #11998e, #38ef7d); border-radius: 16px; padding: 24px; margin: 30px 0; color: white;">
        <div style="font-size: 14px; opacity: 0.9; margin-bottom: 8px;">Amount Withdrawn</div>
        <div style="font-size: 36px; font-weight: 700;">₿ ${amount.toFixed(8)}</div>
        <div style="font-size: 14px; opacity: 0.9; margin-top: 8px;">≈ $${(amount * 50000).toLocaleString()} USD</div>
      </div>

      <!-- Processing Info -->
      <div style="background: #fff3cd; border-radius: 12px; padding: 20px; margin: 20px 0; border-left: 4px solid #ffc107;">
        <div style="color: #856404; text-align: left;">
          <div style="font-weight: 600; margin-bottom: 8px;">📋 Processing Details:</div>
          <div style="font-size: 14px; line-height: 1.6;">
            • Processing time: 1-3 business days<br>
            • You'll receive a bank notification<br>
            • Network fee: ₿ 0.50 (already deducted)<br>
            • Status: ✅ Approved & Sent
          </div>
        </div>
      </div>

      <!-- Action Button -->
      <div style="margin: 30px 0;">
        <a href="https://djiiamcdhasddnbexcgh.lovable.app" style="display: inline-block; background: linear-gradient(135deg, #11998e, #38ef7d); color: white; text-decoration: none; padding: 16px 32px; border-radius: 12px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 16px rgba(17, 153, 142, 0.3);">
          Back to Wallet 💼
        </a>
      </div>

      <!-- Footer Message -->
      <p style="color: #888; font-size: 14px; margin: 20px 0 0 0;">Thank you for playing with Royal Stake. Check your bank account soon! 🏆</p>
    </div>

    <!-- Footer -->
    <div style="text-align: center; margin-top: 30px;">
      <p style="color: rgba(255,255,255,0.8); font-size: 14px; margin: 0;">Royal Stake - Your Trusted Gaming Partner</p>
    </div>
  </div>
</body>
</html>
`;

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, type, amount }: EmailRequest = await req.json();

    console.log(`Attempting to send ${type} email to ${email} for amount: ₿${amount}`);

    const isDeposit = type === 'deposit';
    const subject = isDeposit 
      ? `🎉 Deposit Successful - ₿${amount.toFixed(2)} Added to Your Wallet!`
      : `💸 Withdrawal Processed - ₿${amount.toFixed(2)} On The Way!`;
    
    const html = isDeposit 
      ? createDepositEmailHTML(amount)
      : createWithdrawalEmailHTML(amount);

    // For testing, send to the verified email address (ridhamlimbasiya.25@gmail.com)
    // This is a Resend limitation during domain verification
    const emailResponse = await resend.emails.send({
      from: "RoyalStake <onboarding@resend.dev>",
      to: ["ridhamlimbasiya.25@gmail.com"], // Send to verified email for testing
      subject: `[TEST for ${email}] ${subject}`,
      html: `
        <div style="background: #f0f0f0; padding: 20px; margin-bottom: 20px; border-radius: 8px;">
          <h3>🧪 TEST EMAIL</h3>
          <p><strong>Originally intended for:</strong> ${email}</p>
          <p><strong>Transaction:</strong> ${type}</p>
          <p><strong>Amount:</strong> ₿${amount}</p>
        </div>
        ${html}
      `,
    });

    console.log("Email API response:", emailResponse);

    if (emailResponse.error) {
      console.error("Resend API error:", emailResponse.error);
      return new Response(JSON.stringify({ 
        success: false, 
        error: "Email service error",
        details: emailResponse.error 
      }), {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      });
    }

    return new Response(JSON.stringify({ 
      success: true, 
      message: `${isDeposit ? 'Deposit' : 'Withdrawal'} email sent successfully (TEST MODE)`,
      note: `Email sent to ridhamlimbasiya.25@gmail.com as test for ${email}`,
      emailId: emailResponse.data?.id 
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-wallet-email function:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
