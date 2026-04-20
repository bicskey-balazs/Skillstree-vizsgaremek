import Navbar from "../../components/layout/Navbar";
import { GetSession } from '@/src/session/session';
import ProfilePictureUploader from './ProfilePictureUploader';
import PersonalDataForm from './PersonalDataForm';
import PasswordUpdateForm from './PasswordUpdateForm';
import DeleteAccountButton from './DeleteAccountButton';

export default async function UserSettingsPage() {
  const session = await GetSession();
  const S3_BASE_URL = "https://vizsgaremek-pfp.s3.eu-north-1.amazonaws.com";

  const currentPicPath = session.user?.profile_picture;
  const initialPictureUrl = currentPicPath?.startsWith("http") 
    ? currentPicPath 
    : `${S3_BASE_URL}/${currentPicPath}`;
  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-100/10 to-[#050814] flex flex-col">
      <Navbar username={session.user?.name || null} imageLink={session.user?.profile_picture || null} isadmin={session.user?.isadmin || false} coursecreatenumber={session.user?.coursecreatenumber || null} userId={session.user?.id || null} />

      <main className="flex-1 px-4 py-10 sm:px-6 lg:px-8 flex justify-center">
        <div className="w-full max-w-6xl space-y-8">
          <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.25em] text-emerald-300/70">
                Fiók & beállítások
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-emerald-50">
                User Settings
              </h1>
              <p className="text-sm text-emerald-200/80 max-w-xl">
                Itt tudod finomhangolni a SkillTree élményedet: személyes adatok, jelszó és előfizetések egy helyen.
              </p>
            </div>
          </header>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)]">
            {/* Bal oszlop: profil + biztonság */}
            <div className="space-y-6">
              {/* Személyes adatok */}
              <section className="relative overflow-hidden rounded-2xl border border-emerald-700/50 bg-slate-950/70 shadow-xl shadow-emerald-900/40 backdrop-blur-xl">
                <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_0_0,#22c55e33,transparent_60%),radial-gradient(circle_at_100%_0,#38bdf833,transparent_55%)]" />
                <div className="relative p-6 sm:p-8 space-y-6">
                  <header className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold text-emerald-50">Személyes adatok</h2>
                      <p className="text-xs text-emerald-200/80">
                        Tartsd naprakészen a profilod, hogy a kurzusajánlók pontosabbak legyenek.
                      </p>
                    </div>
                    <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-emerald-200">
                      látható csak neked
                    </span>
                  </header>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block text-xs font-medium uppercase tracking-wide text-emerald-200/80">
                        Profilkép
                      </label>
                      <ProfilePictureUploader 
                        initialPicture={initialPictureUrl} 
                        token={session.token ?? ""} 
                      />
                      <p className="mt-1 text-[11px] text-emerald-300/80">
                        Támogatott formátumok: JPG, PNG, WEBP – max. 5 MB.
                      </p>
                    </div>

                    <PersonalDataForm 
                    initialName={session.user?.name || ""} 
                    initialEmail={session.user?.email || ""} 
                  />
                  </div>
                </div>
              </section>

              {/* Biztonság & jelszó */}
              <section className="rounded-2xl border border-emerald-700/40 bg-slate-950/80 shadow-xl shadow-emerald-900/40 backdrop-blur-xl p-6 sm:p-8 space-y-6">
                <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-emerald-50">Biztonság & jelszó</h2>
                    <p className="text-xs text-emerald-200/80">
                      Erősítsd meg a fiókod: válassz erős jelszót és kapcsold be a kétlépcsős hitelesítést.
                    </p>
                  </div>
                </header>

                <PasswordUpdateForm />
              </section>
            </div>

            {/* Jobb oszlop: előfizetések + egyéb */}
            <div className="space-y-6">

              {/* Veszélyzóna */}
              <section className="rounded-2xl border border-red-700/60 bg-gradient-to-r from-red-900/60 via-slate-950/90 to-transparent p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-red-100">Veszélyzóna</h2>
                    <p className="text-[11px] text-red-100/80">
                      Itt tudod véglegesen törölni a fiókodat. Ez a művelet nem visszavonható.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-[11px] text-red-100/80">
                    Az összes kurzus progressz véglegesen törlődik.
                  </p>

                  <DeleteAccountButton />
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
