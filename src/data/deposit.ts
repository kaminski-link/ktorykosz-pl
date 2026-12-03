/** Stawki kaucji z rozporządzenia MKiŚ z 8 lipca 2024 r. (Dz.U. 2024 poz. 1046), potwierdzone 3.12.2026 na gov.pl. */
export interface DepositKind {
  id: 'pet' | 'puszka' | 'szklo'
  label: string
  hint: string
  grosze: number
}
export const DEPOSIT_KINDS: DepositKind[] = [
  { id: 'pet', label: 'Butelki PET do 3 l', hint: 'jednorazowe z tworzyw sztucznych, 0,50 zł za sztukę', grosze: 50 },
  { id: 'puszka', label: 'Puszki metalowe do 1 l', hint: '0,50 zł za sztukę', grosze: 50 },
  { id: 'szklo', label: 'Szklane butelki wielokrotnego użytku do 1,5 l', hint: '1,00 zł za sztukę', grosze: 100 },
];
export const DEPOSIT_SOURCE = {
  act: 'Rozporządzenie Ministra Klimatu i Środowiska z dnia 8 lipca 2024 r. w sprawie wysokości kaucji dla poszczególnych rodzajów opakowań objętych systemem kaucyjnym (Dz.U. 2024 poz. 1046)',
  actUrl: 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20240001046',
  gov: 'Serwis Ministerstwa Klimatu i Środowiska, system kaucyjny',
  govUrl: 'https://www.gov.pl/web/klimat/system-kaucyjny',
};
