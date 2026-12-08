import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { CertificateData } from "@/data/materials";
import { formatDate } from "@/lib/format";
import { pdfColors as c } from "./fonts";
import { QrPdf } from "./qr-pdf";

const s = StyleSheet.create({
  page: { backgroundColor: c.canvas, padding: 28, fontFamily: "Inter", color: c.ink },
  frame: { flex: 1, borderWidth: 1, borderColor: c.goldLine, padding: 40, justifyContent: "space-between" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  brand: { fontSize: 14, fontWeight: 600 },
  kicker: { fontSize: 9, letterSpacing: 2.4, color: c.gold, textTransform: "uppercase", fontFamily: "Newsreader" },
  center: { alignItems: "center", textAlign: "center" },
  small: { fontSize: 8.5, letterSpacing: 1.8, textTransform: "uppercase", color: c.muted },
  company: { fontFamily: "Newsreader", fontSize: 40, marginTop: 12 },
  text: { fontFamily: "Newsreader", fontStyle: "italic", fontSize: 14, color: c.muted, marginTop: 14, maxWidth: 520, lineHeight: 1.35 },
  project: { fontSize: 16, fontWeight: 600, marginTop: 22 },
  meta: { fontSize: 9.5, color: c.muted, marginTop: 6 },
  foot: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", fontSize: 8.5, color: c.muted },
});

export function CertificatePdf({ data, origin }: { data: CertificateData; origin: string }) {
  return (
    <Document title={`Projektdiplom – ${data.project.name}`} author="Avtryck">
      <Page size="A4" orientation="landscape" style={s.page}>
        <View style={s.frame}>
          <View style={s.row}>
            <Text style={s.brand}>Avtryck</Text>
            <Text style={s.kicker}>Projektdiplom</Text>
          </View>
          <View style={s.center}>
            <Text style={s.small}>Detta diplom tilldelas</Text>
            <Text style={s.company}>{data.company.name}</Text>
            <Text style={s.text}>{data.text}</Text>
            <Text style={s.project}>{data.project.name}</Text>
            <Text style={s.meta}>
              {data.location} · Färdigställt {formatDate(data.completedAt)}
            </Text>
          </View>
          <View style={s.foot}>
            <View>
              <Text style={{ color: c.ink, fontWeight: 500 }}>{data.tier.name}</Text>
              <Text style={{ marginTop: 3 }}>I samarbete med {data.organization.name}</Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 10 }}>
              <View style={{ alignItems: "flex-end" }}>
                <Text>Certifikat</Text>
                <Text style={{ color: c.ink, fontWeight: 500, marginTop: 2 }}>{data.id}</Text>
              </View>
              <QrPdf text={origin + data.publicPath} size={56} />
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}
