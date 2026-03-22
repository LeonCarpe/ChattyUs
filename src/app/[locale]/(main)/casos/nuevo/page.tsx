import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "@/lib/navigation";
import { getTranslations } from "next-intl/server";
import { CaseWizard } from "@/components/case/CaseWizard";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("case");
  return { title: `${t("newTitle")} – Between Us App` };
}

export default async function NuevoCasoPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/iniciar-sesion");

  const t = await getTranslations("case");

  return (
    <div style={{ padding: "2.5rem 0 5rem" }}>
      <div
        className="container-page"
        style={{ maxWidth: "680px", marginInline: "auto" }}
      >
        <div style={{ marginBottom: "2rem", textAlign: "center" }}>
          <h1
            style={{
              fontSize: "1.875rem",
              fontWeight: 800,
              color: "var(--color-text)",
              letterSpacing: "-0.03em",
              marginBottom: "0.5rem",
            }}
          >
            {t("newTitle")}
          </h1>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.9375rem" }}>
            {t("newSubtitle")}
          </p>
        </div>
        <CaseWizard />
      </div>
    </div>
  );
}
