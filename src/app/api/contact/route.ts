import { NextResponse } from "next/server";
import { saveContactMessage } from "@/lib/repository";
import { contactFormSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please fill in all required fields correctly.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const saved = saveContactMessage(parsed.data);
    return NextResponse.json(
      {
        success: true,
        referenceId: `MSG-${saved.id}`,
        message:
          "Thank you for contacting STAMINA BOOST support. Our team has received your inquiry.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/contact]", err);
    return NextResponse.json(
      { error: "Unable to submit your message right now." },
      { status: 500 }
    );
  }
}
