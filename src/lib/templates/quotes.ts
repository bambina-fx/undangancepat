import type { EventType } from "../constants";

export type QuotePreset = { label: string; group: string; text: string };

// Pilihan kutipan/doa siap pakai. Client tetap bisa mengubah teksnya setelah memilih.
export const QUOTE_PRESETS: Record<EventType, QuotePreset[]> = {
  wedding: [
    {
      group: "Islami",
      label: "QS. Ar-Rum: 21",
      text: "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.\n(QS. Ar-Rum: 21)",
    },
    {
      group: "Islami",
      label: "QS. Adz-Dzariyat: 49",
      text: "Dan segala sesuatu Kami ciptakan berpasang-pasangan agar kamu mengingat (kebesaran Allah).\n(QS. Adz-Dzariyat: 49)",
    },
    {
      group: "Islami",
      label: "QS. Yasin: 36",
      text: "Mahasuci (Allah) yang telah menciptakan semuanya berpasang-pasangan, baik dari apa yang ditumbuhkan oleh bumi dan dari diri mereka sendiri, maupun dari apa yang tidak mereka ketahui.\n(QS. Yasin: 36)",
    },
    {
      group: "Islami",
      label: "Doa untuk pengantin",
      text: "Baarakallahu laka wa baaraka 'alaika wa jama'a bainakumaa fii khair.\nSemoga Allah memberkahimu dan menetapkan keberkahan atasmu, serta mengumpulkan kalian berdua dalam kebaikan.\n(HR. Abu Dawud & Tirmidzi)",
    },
    {
      group: "Kristiani",
      label: "Matius 19:6",
      text: "Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.\n(Matius 19:6)",
    },
    {
      group: "Kristiani",
      label: "Kejadian 2:24",
      text: "Sebab itu seorang laki-laki akan meninggalkan ayahnya dan ibunya dan bersatu dengan isterinya, sehingga keduanya menjadi satu daging.\n(Kejadian 2:24)",
    },
    {
      group: "Kristiani",
      label: "1 Korintus 13:4,7",
      text: "Kasih itu sabar; kasih itu murah hati... Ia menutupi segala sesuatu, percaya segala sesuatu, mengharapkan segala sesuatu, sabar menanggung segala sesuatu.\n(1 Korintus 13:4,7)",
    },
    {
      group: "Umum",
      label: "Dua hati, satu tujuan",
      text: "Dua hati yang dipertemukan dalam satu tujuan. Dengan izin Tuhan, kami memulai perjalanan baru sebagai sepasang suami istri.",
    },
    {
      group: "Umum",
      label: "Cinta & waktu",
      text: "Cinta bukan tentang menemukan orang yang sempurna, melainkan belajar melihat orang yang tidak sempurna dengan cara yang sempurna.",
    },
  ],
  birthday: [
    { group: "Ceria", label: "Hari spesial", text: "Hari ini hari yang spesial! Yuk rayakan bersama dengan tawa, kue, dan banyak kebahagiaan." },
    { group: "Ceria", label: "Bertambah besar", text: "Satu tahun lagi bertambah besar, bertambah pintar, dan bertambah bahagia. Terima kasih sudah menemani setiap langkah kecilku." },
    { group: "Doa", label: "Doa orang tua", text: "Semoga tumbuh menjadi anak yang sehat, sholeh/sholehah, cerdas, dan selalu membawa kebahagiaan bagi keluarga dan sekitarnya." },
    { group: "Doa", label: "Doa singkat", text: "Semoga panjang umur, sehat selalu, dan menjadi kebanggaan keluarga. Aamiin." },
    { group: "Ceria", label: "Ajak teman", text: "Pesta tidak akan seru tanpa kamu! Ayo datang, bermain, dan bergembira bersama." },
  ],
  family: [
    {
      group: "Silaturahmi",
      label: "Menyambung silaturahmi",
      text: "Barang siapa yang ingin dilapangkan rezekinya dan dipanjangkan umurnya, hendaklah ia menyambung tali silaturahmi.\n(HR. Bukhari & Muslim)",
    },
    { group: "Kehangatan", label: "Keluarga adalah rumah", text: "Keluarga adalah tempat kita pulang, tempat cinta tak pernah usai, dan tempat kenangan terindah tercipta." },
    { group: "Kehangatan", label: "Berkumpul kembali", text: "Tidak ada yang lebih berharga daripada waktu yang kita habiskan bersama orang-orang tercinta. Mari berkumpul kembali." },
    { group: "Halalbihalal", label: "Mohon maaf lahir batin", text: "Taqabbalallahu minna wa minkum. Mohon maaf lahir dan batin. Mari pererat persaudaraan dalam suasana yang penuh berkah." },
  ],
  business: [
    { group: "Profesional", label: "Kolaborasi", text: "Kolaborasi yang kuat lahir dari pertemuan yang bermakna. Kami menantikan kehadiran Bapak/Ibu untuk bertukar gagasan dan memperluas jejaring." },
    { group: "Profesional", label: "Apresiasi mitra", text: "Terima kasih atas kepercayaan dan kerja sama yang telah terjalin. Mari bersama merayakan pencapaian dan menyongsong peluang baru." },
    { group: "Profesional", label: "Tumbuh bersama", text: "Bersama, kita tumbuh lebih jauh. Acara ini menjadi wadah untuk menyelaraskan visi dan langkah ke depan." },
    { group: "Formal", label: "Undangan resmi", text: "Kehadiran Bapak/Ibu merupakan kehormatan bagi kami dan akan menambah makna acara ini." },
  ],
};
