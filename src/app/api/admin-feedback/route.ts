import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

async function getAdminClient(request: NextRequest) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return { error: "Login required.", status: 401 };
  }

  const token = authorization.replace("Bearer ", "");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return {
      error: "Supabase configuration missing.",
      status: 500,
    };
  }

  const supabase = createClient(url, key, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);

  if (error || !user || user.app_metadata?.role !== "admin") {
    return {
      error: "Admin access required.",
      status: 403,
    };
  }

  return { supabase };
}

export async function GET(request: NextRequest) {
  try {
    const auth = await getAdminClient(request);

    if ("error" in auth) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }

    const { data, error } = await auth.supabase
      .from("feedback_messages")
      .select("id, name, email, subject, message, status, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("FEEDBACK LOAD ERROR:", error.message);

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      feedback: data || [],
    });
  } catch (error) {
    console.error("FEEDBACK API ERROR:", error);

    return NextResponse.json(
      { error: "Could not load feedback." },
      { status: 500 }
    );
  }
}