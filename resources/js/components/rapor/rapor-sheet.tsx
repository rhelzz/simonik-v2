import type { Grade } from '@/lib/grade';

export type RaporAspectRow = {
    id: number;
    no: number;
    kemampuan: string;
    score: number | null;
    grade: Grade | null;
    qualification: string | null;
};

export type RaporSheetProps = {
    student: {
        id: number;
        name: string;
        nis: string;
        class: string | null;
        department: string | null;
        industry: string | null;
        period: string | null;
        startLabel: string | null;
        endLabel: string | null;
    };
    teknis: RaporAspectRow[];
    nonTeknis: RaporAspectRow[];
    attendance: {
        hadir: number;
        izin: number;
        sakit: number;
        alpha: number;
    };
    printedYear: number;
    pembimbingSignatureUrl: string | null;
    schoolLogoUrl: string | null;
    industryLogoUrl: string | null;
    signatories: {
        teacherName: string | null;
        pembimbingName: string | null;
    };
    id?: string;
    className?: string;
};

export function RaporSheet({
    student,
    teknis,
    nonTeknis,
    attendance,
    printedYear,
    pembimbingSignatureUrl,
    schoolLogoUrl,
    industryLogoUrl,
    signatories,
    id,
    className = '',
}: RaporSheetProps) {
    const periodMatch = student.period?.match(/(\d{4}\s*\/\s*\d{4})/);
    const academicYearLabel = periodMatch
        ? `Tahun Pelajaran ${periodMatch[1].replace(/\s+/g, '')}`
        : student.period
          ? student.period
          : `Tahun Pelajaran ${printedYear}/${printedYear + 1}`;

    return (
        <article
            id={id}
            className={`mx-auto max-w-3xl text-[13px] leading-relaxed text-black print:text-[11.5px] print:leading-snug ${className}`}
        >
            {/* Kop */}
            <header className="space-y-3 print:space-y-1.5">
                <div className="grid grid-cols-[5rem_1fr_5rem] items-center gap-4 pb-3 print:grid-cols-[4rem_1fr_4rem] print:gap-3 print:pb-1.5">
                    <div className="flex justify-start">
                        {schoolLogoUrl ? (
                            <img
                                src={schoolLogoUrl}
                                alt="Logo Sekolah"
                                className="size-20 object-contain print:size-16"
                            />
                        ) : (
                            <div className="grid size-20 place-items-center rounded-md border border-dashed border-black/35 bg-black/[0.03] px-1 text-center text-[10px] leading-tight font-medium text-black/55 print:hidden">
                                LOGO SEKOLAH
                            </div>
                        )}
                    </div>
                    <div className="text-center leading-snug">
                        <p className="text-xs font-medium tracking-[0.12em] uppercase print:text-[11px]">
                            Kerja Sama Penyelenggaraan PKL
                        </p>
                        <p className="mt-0.5 text-xl font-extrabold tracking-wide uppercase print:text-lg">
                            SMK Negeri 1 Ciomas
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium tracking-wider text-black/85 uppercase print:text-[10px]">
                            Dengan
                        </p>
                        <p className="mt-0.5 text-base font-extrabold tracking-wide uppercase print:text-sm">
                            {student.industry ?? 'Dunia Usaha / Dunia Industri'}
                        </p>
                        <p className="mt-0.5 text-[11px] text-black/80 print:text-[10px]">
                            Kemitraan Satuan Pendidikan dan Dunia Kerja
                        </p>
                    </div>
                    <div className="flex justify-end">
                        {industryLogoUrl ? (
                            <img
                                src={industryLogoUrl}
                                alt={
                                    student.industry
                                        ? `Logo ${student.industry}`
                                        : 'Logo Perusahaan'
                                }
                                className="size-20 object-contain print:size-16"
                            />
                        ) : (
                            <div className="grid size-20 place-items-center rounded-md border border-dashed border-black/35 bg-black/[0.03] px-1 text-center text-[10px] leading-tight font-medium text-black/55 print:hidden">
                                LOGO INDUSTRI
                            </div>
                        )}
                    </div>
                </div>
                <div className="space-y-0.5">
                    <div className="w-full border-t-[3px] border-black" />
                    <div className="w-full border-t border-black" />
                </div>
                <div className="pt-1 text-center print:pt-0.5">
                    <h1 className="text-base leading-snug font-extrabold tracking-wide uppercase sm:text-lg print:text-[15px]">
                        Penilaian
                        <br />
                        Praktek Kerja Lapangan
                    </h1>
                    <p className="mt-0.5 text-xs font-semibold text-black/80 uppercase print:text-[11px]">
                        {academicYearLabel}
                    </p>
                </div>
            </header>

            {/* Identitas */}
            <section className="mt-4 grid grid-cols-2 gap-x-8 gap-y-1.5 print:mt-2.5 print:gap-x-6 print:gap-y-1">
                <Identity label="Nama" value={student.name} />
                <Identity label="NIS" value={student.nis} />
                <Identity label="Kelas" value={student.class ?? '—'} />
                <Identity label="Jurusan" value={student.department ?? '—'} />
                <Identity label="Tempat PKL" value={student.industry ?? '—'} />
                <Identity label="Periode" value={student.period ?? '—'} />
                <Identity label="Mulai PKL" value={student.startLabel ?? '—'} />
                <Identity label="Selesai PKL" value={student.endLabel ?? '—'} />
            </section>

            {/* Nilai teknis */}
            <ScoreTable
                title="A. Aspek Teknis / Kompetensi Kejuruan"
                rows={teknis}
            />

            {/* Nilai non-teknis */}
            <ScoreTable
                title="B. Aspek Non-Teknis / Sikap Kerja"
                rows={nonTeknis}
            />

            {/* Rekap kehadiran */}
            <section className="mt-5 break-inside-avoid print:mt-3">
                <h3 className="text-sm font-bold print:text-xs">
                    C. Rekap Kehadiran
                </h3>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4 print:mt-1.5 print:grid-cols-4">
                    <Recap label="Hadir" value={attendance.hadir} />
                    <Recap label="Izin" value={attendance.izin} />
                    <Recap label="Sakit" value={attendance.sakit} />
                    <Recap label="Alpha" value={attendance.alpha} />
                </div>
            </section>

            {/* Pengesahan dokumen */}
            <footer className="mt-8 break-inside-avoid text-xs print:mt-4 print:text-[11px]">
                <p className="text-right text-black/80">
                    ..................., .................... {printedYear}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-8 text-center print:mt-2">
                    <div className="flex flex-col items-center">
                        <p className="font-bold text-black">
                            Guru Pembimbing PKL
                        </p>
                        <p className="mt-0.5 text-black/65">
                            SMK Negeri 1 Ciomas
                        </p>
                        <div className="h-20 print:h-14" />
                        <p className="font-bold text-black underline underline-offset-4">
                            {signatories.teacherName ?? 'Nama Guru Pembimbing'}
                        </p>
                        <p className="mt-1 text-black/65">
                            NIP. ......................
                        </p>
                    </div>

                    <div className="flex flex-col items-center">
                        <p className="font-bold text-black">
                            Pembimbing Industri
                        </p>
                        <p className="mt-0.5 text-black/65">
                            {student.industry ?? 'Dunia Usaha / Dunia Industri'}
                        </p>
                        <div className="flex h-20 items-center justify-center print:h-14">
                            {pembimbingSignatureUrl && (
                                <img
                                    src={pembimbingSignatureUrl}
                                    alt="TTD Pembimbing Industri"
                                    className="max-h-16 object-contain print:max-h-12"
                                />
                            )}
                        </div>
                        <p className="font-bold text-black underline underline-offset-4">
                            {signatories.pembimbingName ??
                                'Nama Pembimbing Industri'}
                        </p>
                        <p className="mt-1 text-black/65">
                            Jabatan: ......................
                        </p>
                    </div>
                </div>

                <div className="mt-6 border-t border-black/15 pt-3 text-center text-[11px] text-black/60 print:mt-3 print:pt-2 print:text-[10px]">
                    Dokumen diterbitkan melalui SIMONIK — Sistem Monitoring PKL
                </div>
            </footer>
        </article>
    );
}

function Identity({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex gap-2">
            <span className="w-28 shrink-0 text-black/60">{label}</span>
            <span className="font-semibold">: {value}</span>
        </div>
    );
}

function ScoreTable({ title, rows }: { title: string; rows: RaporAspectRow[] }) {
    return (
        <section className="mt-5 break-inside-avoid print:mt-3">
            <h3 className="text-sm font-bold print:text-xs">{title}</h3>
            {rows.length === 0 ? (
                <p className="mt-1 text-xs text-black/60">
                    Belum ada aspek penilaian.
                </p>
            ) : (
                <div className="mt-2 overflow-x-auto print:mt-1.5 print:overflow-visible">
                    <table className="w-full min-w-md border-collapse print:min-w-0">
                        <thead>
                            <tr className="bg-black/5 text-left text-xs print:text-[11px]">
                                <th className="w-8 border border-black/20 px-2 py-1.5 text-center print:py-1">
                                    No
                                </th>
                                <th className="border border-black/20 px-2 py-1.5 print:py-1">
                                    Kemampuan / Kompetensi
                                </th>
                                <th className="w-16 border border-black/20 px-2 py-1.5 text-center print:py-1">
                                    Nilai
                                </th>
                                <th className="w-14 border border-black/20 px-2 py-1.5 text-center print:py-1">
                                    Grade
                                </th>
                                <th className="w-24 border border-black/20 px-2 py-1.5 print:py-1">
                                    Keterangan
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row) => (
                                <tr key={row.id}>
                                    <td className="border border-black/20 px-2 py-1.5 text-center print:py-1">
                                        {row.no}
                                    </td>
                                    <td className="border border-black/20 px-2 py-1.5 print:py-1">
                                        {row.kemampuan}
                                    </td>
                                    <td className="border border-black/20 px-2 py-1.5 text-center font-semibold print:py-1">
                                        {row.score ?? '—'}
                                    </td>
                                    <td className="border border-black/20 px-2 py-1.5 text-center print:py-1">
                                        {row.grade ?? '—'}
                                    </td>
                                    <td className="border border-black/20 px-2 py-1.5 text-xs print:py-1 print:text-[11px]">
                                        {row.qualification ?? '—'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}

function Recap({ label, value }: { label: string; value: number }) {
    return (
        <div className="rounded border border-black/15 px-2 py-1.5 text-center print:py-1">
            <p className="text-lg font-extrabold print:text-base">{value}</p>
            <p className="text-[11px] text-black/60 print:text-[10px]">
                {label}
            </p>
        </div>
    );
}
