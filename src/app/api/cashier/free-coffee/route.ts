import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";

export async function POST(request: NextRequest) {
  try {
    // 1. Verify cashier session
    const authHeader = request.headers.get("authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const accessToken = authHeader.substring(7);

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (authError || !user || user.app_metadata?.role !== "cashier") {
      return NextResponse.json(
        { error: "Cashier access required." },
        { status: 403 }
      );
    }

    // 2. Create admin client
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!serviceKey) {
      throw new Error("Server configuration error.");
    }

    const adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      serviceKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // 3. Check active cashier
    const { data: staff, error: staffError } = await adminClient
      .from("cashier_staff")
      .select("id")
      .eq("id", user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (staffError || !staff) {
      return NextResponse.json(
        { error: "Cashier account is inactive." },
        { status: 403 }
      );
    }

    // 4. Read request body
    const body = await request.json();

    const { qrToken, branch, idempotencyKey } = body;

    // 5. Validate QR token
    if (
      typeof qrToken !== "string" ||
      !/^[a-f0-9]{64}$/i.test(qrToken)
    ) {
      return NextResponse.json(
        { error: "Invalid QR code." },
        { status: 400 }
      );
    }

    // 6. Validate branch
    if (!["Gənclik", "28 May"].includes(branch)) {
      return NextResponse.json(
        { error: "Invalid branch." },
        { status: 400 }
      );
    }

    // 7. Validate idempotency key
    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (
      typeof idempotencyKey !== "string" ||
      !uuidPattern.test(idempotencyKey)
    ) {
      return NextResponse.json(
        { error: "Invalid transaction key." },
        { status: 400 }
      );
    }

    // 8. Hash QR token
    const tokenHash = createHash("sha256")
      .update(qrToken)
      .digest("hex");

    // 9. Redeem free coffee
    const { data, error } = await adminClient.rpc(
      "cashier_redeem_free_coffee",
      {
        p_cashier_id: user.id,
        p_token_hash: tokenHash,
        p_branch: branch,
        p_idempotency_key: idempotencyKey,
      }
    );

    if (error) {
      console.error("Free coffee redemption RPC error:", error);

      return NextResponse.json(
        { error: error.message || "Free coffee could not be redeemed." },
        { status: 400 }
      );
    }

    // 10. Get updated stamp information
    const { data: customer } = await adminClient
      .from("customer_qr_tokens")
      .select("user_id")
      .eq("token_hash", tokenHash)
      .eq("is_active", true)
      .maybeSingle();

    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found." },
        { status: 404 }
      );
    }

    const { data: stamps, error: stampsError } = await adminClient
      .from("coffee_stamps")
      .select(
        "stamp_count, free_coffee_available, total_paid_coffees, total_free_coffees"
      )
      .eq("user_id", customer.user_id)
      .maybeSingle();

    if (stampsError) {
      console.error("Coffee stamp lookup error:", stampsError);
    }

    return NextResponse.json(
      {
        success: true,
        duplicate: data.duplicate ?? false,
        stampCount: stamps?.stamp_count ?? 0,
        freeCoffeeAvailable:
          stamps?.free_coffee_available ?? false,
        totalPaidCoffees: stamps?.total_paid_coffees ?? 0,
        totalFreeCoffees: stamps?.total_free_coffees ?? 0,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Free coffee redemption error:", error);

    return NextResponse.json(
      { error: "Unable to redeem free coffee." },
      { status: 500 }
    );
  }
}