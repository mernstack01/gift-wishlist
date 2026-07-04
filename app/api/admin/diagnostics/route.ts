import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";

function getMongoErrorCode(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);

  if (message.includes("MONGODB_URI")) return "missing_mongodb_uri";
  if (message.includes("bad auth") || message.includes("Authentication failed")) {
    return "mongo_auth_failed";
  }
  if (message.includes("querySrv") || message.includes("ENOTFOUND") || message.includes("ECONNREFUSED")) {
    return "mongo_dns_failed";
  }
  if (message.includes("timed out") || message.includes("Server selection timed out")) {
    return "mongo_network_failed";
  }

  return "mongo_connection_failed";
}

export async function GET() {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const env = {
    MONGODB_URI: Boolean(process.env.MONGODB_URI),
    MONGODB_DB: Boolean(process.env.MONGODB_DB),
    ADMIN_EMAIL: Boolean(process.env.ADMIN_EMAIL),
    ADMIN_PASSWORD: Boolean(process.env.ADMIN_PASSWORD),
    SESSION_SECRET: Boolean(process.env.SESSION_SECRET),
    NEXT_PUBLIC_APP_URL: Boolean(process.env.NEXT_PUBLIC_APP_URL)
  };

  try {
    const connection = await connectMongo();
    return NextResponse.json({
      ok: true,
      env,
      database: connection.connection.db?.databaseName || null
    });
  } catch (error) {
    console.error("Admin diagnostics failed", error);
    return NextResponse.json(
      {
        ok: false,
        env,
        error: getMongoErrorCode(error)
      },
      { status: 500 }
    );
  }
}
