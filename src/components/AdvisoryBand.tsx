const PILLARS = [
  {
    num: "01",
    title: "Penyenaraian Disahkan & Patuh LPPEH",
    desc: "Setiap iklan di NextProp4U melalui semakan moderasi, pengesahan identiti pemilik atau nombor REN/PEA/REA aktif, serta perlindungan anti-duplikat.",
  },
  {
    num: "02",
    title: "Rujukan Nilai Pasaran JPPH & DSR",
    desc: "Pembeli dan pemilik mendapat kejelasan angka sejak awal — daripada had pinjaman DSR dan kos guaman SRO 2023 hinggalah julat harga koridor terkini.",
  },
  {
    num: "03",
    title: "Ekosistem Pemilik, REN & Pemaju",
    desc: "Menghubungkan pembeli rumah pertama, keluarga, pelabur korporat, pemilik rumah langsung, perunding berdaftar dan projek pelancaran baharu di satu platform.",
  },
  {
    num: "04",
    title: "Pengurusan Iklan & Prestasi Telus",
    desc: "Pengiklan dan perunding boleh mengurus hartanah, memantau paparan serta klik WhatsApp, dan mengaktifkan pas Spotlight atau ruang tajaan terus dari akaun sendiri.",
  },
];

export function AdvisoryBand() {
  return (
    <section
      id="pendekatan"
      className="surface-ink studio-section--wide"
      aria-labelledby="heading-pendekatan"
    >
      <div className="container">
        <div className="section-head-split" data-reveal>
          <h2 id="heading-pendekatan">Mengapa Pembeli, Pemilik &amp; Pengiklan Memilih NextProp4U</h2>
          <p className="lead">
            Platform hartanah moden yang menggabungkan penyenaraian disahkan dengan kejelasan kewangan sebenar sejak klik pertama.
          </p>
        </div>

        <div className="ink-rows">
          {PILLARS.map((pillar, idx) => (
            <div
              key={pillar.num}
              className="ink-row"
              data-reveal
              style={{ "--i": idx } as React.CSSProperties}
            >
              <div className="ink-row__num">{pillar.num}</div>
              <h3 className="ink-row__title">{pillar.title}</h3>
              <p className="ink-row__desc">{pillar.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
