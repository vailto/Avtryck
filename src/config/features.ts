/** Delar av demon som kan slås av och på utan att koden tas bort. */
export const features = {
  /**
   * Den guidade demon: välkomstrutan som visas vid första besöket och den flytande guiden i sju steg (`src/components/demo`).
   * Avstängd tills vidare. Allt nås i stället via toppmenyn, och demoflödet startas av besökaren själv.
   * Sätt till `true` för att slå på guiden igen; inget annat behöver ändras.
   */
  guide: false,
} as const;
