import { NextResponse } from "next/server";
import { submitVerifiedReview } from "@/lib/repository";
import { verifiedReviewSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifiedReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please complete all review fields.",
        },
        { status: 400 }
      );
    }

    const review = submitVerifiedReview(parsed.data);
    return NextResponse.json(
      {
        success: true,
        review,
        message:
          "Thank you! Your verified customer review has been submitted for moderation.",
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to submit review.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
