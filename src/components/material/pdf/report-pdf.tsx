import { FEE_BUDGET_LABEL } from "@/data/pitch";
import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { ReportData } from "@/data/materials";
import { measurementKindLabel } from "@/domain/impact";
import { formatPercent, formatSek } from "@/domain/money";
import { formatDate, formatNumber } from "@/lib/format";
import { pdfColors as c } from "./fonts";
import { QrPdf } from "./qr-pdf";

const s = StyleSheet.create({
  page: { padding: 48, paddingBottom: 64, fontFamily: "Inter", fontSize: 10, color: c.ink, lineHeight: 1.45 },
  cover: { padding: 0, fontFamily: "Inter", color: "white", backgroundColor: c.forest },
  coverInner: { flex: 1, padding: 56, justifyContent: "space-between" },
  h1: { fontFamily: "Inter", fontWeight: 700, fontSize: 32, lineHeight: 1.15 },
  h2: { fontSize: 15, fontWeight: 600, marginBottom: 10, marginTop: 22 },
  eyebrow: { fontSize: 8, letterSpacing: 1.6, textTransform: "uppercase", color: c.subtle, marginBottom: 4 },
  muted: { color: c.muted },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 5, borderBottomWidth: 0.5, borderBottomColor: c.line },
  stats: { flexDirection: "row", gap: 10, marginTop: 6 },
  stat: { flex: 1, backgroundColor: c.forestLight, padding: 12, borderRadius: 4 },
  statValue: { fontSize: 18, fontWeight: 600 },
  footer: { position: "absolute", bottom: 28, left: 48, right: 48, flexDirection: "row", justifyContent: "space-between", fontSize: 8, color: c.subtle },
  callout: { backgroundColor: c.canvas, borderLeftWidth: 2, borderLeftColor: c.forest, padding: 12, marginTop: 10 },
});

function Footer({ name }: { name: string }) {
  return (
    <View style={s.footer} fixed>
      <Text>Avtryck Impact Report · {name}</Text>
      <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
    </View>
  );
}

export function ReportPdf({ data, origin }: { data: ReportData; origin: string }) {
  const p = data.project;
  const reported = data.metrics.filter((m) => m.kind !== "expected");
  return (
    <Document title={`Avtryck Impact Report – ${p.name}`} author="Avtryck">
      <Page size="A4" style={s.cover}>
        <View style={s.coverInner}>
          <Text style={{ fontSize: 14, fontWeight: 600 }}>Avtryck</Text>
          <View>
            <Text style={{ fontSize: 9, letterSpacing: 2, textTransform: "uppercase", color: "#b8c9bd", marginBottom: 12 }}>Avtryck Impact Report</Text>
            <Text style={s.h1}>{p.name}</Text>
            <Text style={{ marginTop: 14, fontSize: 11, color: "#d9e5dc" }}>
              {p.location.area}, {p.location.municipality} · Färdigställt {formatDate(p.completedAt!)}
            </Text>
            {data.company && <Text style={{ marginTop: 28, fontSize: 11, color: "#d9e5dc" }}>Framtagen för {data.company.name}</Text>}
          </View>
          <Text style={{ fontSize: 8, color: "#8fae98" }}>Demo: all data i rapporten är fiktiv.</Text>
        </View>
      </Page>

      <Page size="A4" style={s.page}>
        <Text style={s.eyebrow}>Sammanfattning</Text>
        <Text style={{ fontSize: 13, lineHeight: 1.5 }}>{p.shortDescription}</Text>
        <View style={s.stats}>
          <View style={s.stat}>
            <Text style={s.statValue}>{formatSek(data.committedOre)}</Text>
            <Text style={s.muted}>Total finansiering</Text>
          </View>
          <View style={s.stat}>
            <Text style={s.statValue}>{data.sponsors.length}</Text>
            <Text style={s.muted}>Finansierande företag</Text>
          </View>
          {data.company && (
            <View style={s.stat}>
              <Text style={s.statValue}>{formatSek(data.amountOre)}</Text>
              <Text style={s.muted}>
                {data.company.name}s bidrag, {formatPercent(data.share)} av finansieringen
              </Text>
            </View>
          )}
        </View>

        {data.company && data.followUp && (
          <View style={s.callout}>
            <Text style={s.eyebrow}>Ett budskap {data.company.name} kan använda</Text>
            <Text>”{data.followUp.sponsorMessage}”</Text>
          </View>
        )}

        <Text style={s.h2}>Bakgrund och syfte</Text>
        <Text>{p.description}</Text>
        <Text style={{ marginTop: 8 }}>
          <Text style={{ fontWeight: 600 }}>Behovet: </Text>
          {p.problem}
        </Text>
        <Text style={{ marginTop: 6 }}>
          <Text style={{ fontWeight: 600 }}>Vilka som gynnas: </Text>
          {p.beneficiaries}
        </Text>

        {data.followUp && (
          <>
            <Text style={s.h2}>{data.followUp.question}</Text>
            <Text style={s.muted}>{data.followUp.goal}</Text>
            <View style={s.callout}>
              <Text style={s.eyebrow}>Före · Avtryck frågade</Text>
              <Text style={{ fontWeight: 600 }}>{data.followUp.before.question}</Text>
              <Text style={{ marginTop: 3 }}>{data.followUp.before.answer}</Text>
            </View>
            <View style={s.callout}>
              <Text style={s.eyebrow}>Efter · Avtryck frågade</Text>
              <Text style={{ fontWeight: 600 }}>{data.followUp.after.question}</Text>
              <Text style={{ marginTop: 3 }}>{data.followUp.after.answer}</Text>
              <Text style={[s.muted, { marginTop: 3, fontSize: 8 }]}>Svar från {data.organization.name} och de boende</Text>
            </View>
            <View style={[s.stats, { marginTop: 10 }]}>
              <View style={s.stat}>
                <Text style={{ fontWeight: 600, marginBottom: 3 }}>Det här byggdes</Text>
                {data.followUp.built.map((b) => (
                  <Text key={b}>· {b}</Text>
                ))}
              </View>
              <View style={s.stat}>
                <Text style={s.statValue}>
                  {data.followUp.usage.estimated.figure} {data.followUp.usage.estimated.unit}
                </Text>
                <Text style={s.muted}>{data.followUp.usage.estimated.label}</Text>
              </View>
            </View>
            <Text style={[s.muted, { marginTop: 6, fontSize: 8.5 }]}>
              <Text style={{ fontWeight: 600 }}>Så har vi räknat: </Text>
              {data.followUp.usage.estimated.method}
            </Text>
          </>
        )}

        <Text style={s.h2}>Samhällsnytta</Text>
        <View style={[s.row, { borderBottomColor: c.ink }]}>
          <Text style={{ flex: 3, fontWeight: 600 }}>Mätpunkt</Text>
          <Text style={{ flex: 1, textAlign: "right", fontWeight: 600 }}>Förväntat</Text>
          <Text style={{ flex: 1, textAlign: "right", fontWeight: 600 }}>Resultat</Text>
        </View>
        {data.metrics.map((m) => (
          <View key={m.metric.id} style={s.row}>
            <Text style={{ flex: 3 }}>
              {m.metric.label} ({m.metric.unit})
            </Text>
            <Text style={{ flex: 1, textAlign: "right", color: c.muted }}>{formatNumber(m.metric.expectedValue)}</Text>
            <Text style={{ flex: 1, textAlign: "right" }}>{m.kind === "expected" ? "–" : `${formatNumber(m.value)}`}</Text>
          </View>
        ))}
        <View style={s.callout}>
          <Text style={{ fontSize: 9 }}>
            {reported.length > 0
              ? `Resultaten är ${measurementKindLabel[reported[0].kind].toLowerCase()} av ${data.organization.name}. `
              : "Resultaten rapporteras efter färdigställandet. "}
            Resultaten gäller projektet som helhet, som alla partners har finansierat tillsammans.
          </Text>
        </View>
        {data.followUp && (
          <View style={{ marginTop: 14 }}>
            <Text style={s.eyebrow}>Vad forskningen säger, allmänt</Text>
            <Text>{data.followUp.research.text}</Text>
            <Text style={[s.muted, { fontSize: 8.5, marginTop: 2 }]}>
              Källa: {data.followUp.research.source.label}. Allmän kunskap, inte ett resultat som följts upp i projektet.
            </Text>
          </View>
        )}
        <Footer name={p.name} />
      </Page>

      <Page size="A4" style={s.page}>
        <Text style={s.h2}>Finansiering</Text>
        <View style={s.row}>
          <Text>Grundnivå</Text>
          <Text>{formatSek(data.goalOre)}</Text>
        </View>
        <View style={s.row}>
          <Text>Insamlat från företag</Text>
          <Text>{formatSek(data.committedOre)}</Text>
        </View>
        <View style={s.row}>
          <Text style={s.muted}>{FEE_BUDGET_LABEL}</Text>
          <Text style={s.muted}>{formatSek(data.feeOre)}</Text>
        </View>
        <View style={[s.row, { borderBottomColor: c.ink }]}>
          <Text style={{ fontWeight: 600 }}>Utbetalt till projektet</Text>
          <Text style={{ fontWeight: 600 }}>{formatSek(data.payoutOre)}</Text>
        </View>

        <Text style={s.h2}>Genomförande</Text>
        {data.milestones.map((m) => (
          <View key={m.id} style={s.row}>
            <Text>{m.title}</Text>
            <Text style={s.muted}>{formatDate(m.completedDate ?? m.plannedDate)}</Text>
          </View>
        ))}
        {data.updates.slice(-4).map((u) => (
          <View key={u.at + u.title} style={{ marginTop: 8 }}>
            <Text style={{ fontWeight: 600 }}>
              {formatDate(u.at)} · {u.title}
            </Text>
            {u.body && <Text style={s.muted}>{u.body}</Text>}
          </View>
        ))}

        <Text style={s.h2}>Samhällspartners</Text>
        {data.sponsors.map((sp) => (
          <View key={sp.name} style={s.row}>
            <Text>{sp.name}</Text>
            <Text style={s.muted}>
              {sp.tier} · {sp.amount}
            </Text>
          </View>
        ))}

        <Text style={s.h2}>Underhåll och fortsatt uppföljning</Text>
        <Text>
          {data.organization.name} ansvarar för drift och underhåll. Projektets underhållsfond täcker de första åren. Tre år efter invigningen följer Avtryck upp
          samma frågor igen och skickar resultatet till alla partners.
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 20 }}>
          <QrPdf text={`${origin}/projekt/${p.slug}`} size={54} />
          <Text style={s.muted}>Följ projektet på dess offentliga sida på Avtryck.</Text>
        </View>
        <Footer name={p.name} />
      </Page>
    </Document>
  );
}
