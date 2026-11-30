import { useState } from 'react'
import { Table, TopBar, BackButton, Spade, CardsIcon, HatIcon } from './ui'

// Créditos y licencias, en español e inglés.
// 7-PK2 se basa en Cards Against Humanity: su licencia (CC BY-NC-SA 4.0) obliga
// a citar la fuente (también la recopilación de Chris Hallberg, de donde salen
// los textos), no lucrarse y compartir la traducción con la misma licencia. El
// nombre es marca de ellos: por eso el juego se llama distinto y se aclara que
// no hay ninguna relación.

const CAH_URL = "https://www.cardsagainsthumanity.com/"
const JAH_URL = "https://github.com/crhallberg/json-against-humanity"

function Link({ href, children }) {
    return <a href={href} target="_blank" rel="noreferrer"><strong>{children}</strong></a>
}

const CONTENT = {
    es: {
        title: "Créditos",
        tagGame: "Juego",
        tagProject: "Proyecto",
        impostorName: "El Impostor",
        licenseUrl: "https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es",
        cah: (lic) => (
            <>
                <p>
                    <strong>7-PK2</strong> se basa en el juego de cartas <Link href={CAH_URL}>Cards Against Humanity</Link>,
                    publicado por <strong>Cards Against Humanity LLC</strong> bajo la licencia{" "}
                    <Link href={lic}>Creative Commons BY-NC-SA 4.0</Link>.
                </p>
                <p>
                    Las cartas son una <strong>traducción y adaptación al español</strong> de los textos originales, y se
                    publican con esa misma licencia (<strong>CC BY-NC-SA 4.0</strong>): reconocimiento, sin uso comercial y
                    compartir igual.
                </p>
                <p>
                    Textos originales obtenidos de <Link href={JAH_URL}>JSON Against Humanity</Link>, recopilación de{" "}
                    <strong>Chris Hallberg</strong> (<strong>CC BY-NC-SA 4.0</strong>).
                </p>
                <p className="credits__notice">
                    <strong>Lounge</strong> y <strong>7-PK2</strong> no están afiliados, patrocinados ni respaldados por{" "}
                    <strong>Cards Against Humanity LLC</strong>, dueña de la marca «Cards Against Humanity». Ese nombre
                    se menciona aquí solo para indicar de dónde proceden las cartas.
                </p>
            </>
        ),
        impostor: <p>Juego y lista de palabras <strong>propios de Lounge</strong>.</p>,
        lounge: (
            <>
                <p>Proyecto personal, <strong>gratuito y sin ánimo de lucro</strong>, para jugar con amigos.</p>
                <p>
                    Logotipo del as de picas: <strong>creación propia</strong>. Tipografía <strong>Archivo</strong>{" "}
                    (licencia <strong>SIL Open Font</strong>).
                </p>
            </>
        )
    },
    en: {
        title: "Credits",
        tagGame: "Game",
        tagProject: "Project",
        impostorName: "The Impostor",
        licenseUrl: "https://creativecommons.org/licenses/by-nc-sa/4.0/deed.en",
        cah: (lic) => (
            <>
                <p>
                    <strong>7-PK2</strong> is based on the card game <Link href={CAH_URL}>Cards Against Humanity</Link>,
                    published by <strong>Cards Against Humanity LLC</strong> under the{" "}
                    <Link href={lic}>Creative Commons BY-NC-SA 4.0</Link> license.
                </p>
                <p>
                    The cards are a <strong>Spanish translation and adaptation</strong> of the original texts, and are
                    released under the same license (<strong>CC BY-NC-SA 4.0</strong>): attribution, non-commercial and
                    share-alike.
                </p>
                <p>
                    Original texts obtained from <Link href={JAH_URL}>JSON Against Humanity</Link>, a compilation by{" "}
                    <strong>Chris Hallberg</strong> (<strong>CC BY-NC-SA 4.0</strong>).
                </p>
                <p className="credits__notice">
                    <strong>Lounge</strong> and <strong>7-PK2</strong> are not affiliated with, sponsored or endorsed by{" "}
                    <strong>Cards Against Humanity LLC</strong>, owner of the "Cards Against Humanity" trademark. The name
                    is mentioned here only to credit the origin of the cards.
                </p>
            </>
        ),
        impostor: <p>Game and word list <strong>original to Lounge</strong>.</p>,
        lounge: (
            <>
                <p>Personal project, <strong>free and non-profit</strong>, made to play with friends.</p>
                <p>
                    Ace of spades logo: <strong>original work</strong>. Archivo typeface (<strong>SIL Open Font</strong>{" "}
                    license).
                </p>
            </>
        )
    }
}

export default function Credits({ onBack }) {
    const [lang, setLang] = useState("es")
    const t = CONTENT[lang]

    return (
        <Table variant="wide">
            <TopBar left={<BackButton onClick={onBack} label={lang === "es" ? "Volver" : "Back"} />} />

            <div className="center stack" style={{ display: "flex", gap: 8 }}>
                <Spade className="logo logo--md" alt="" />
                <h1 className="title">{t.title}</h1>
                <div className="segmented" role="group" aria-label="Idioma / Language">
                    <button type="button" aria-pressed={lang === "es"} onClick={() => setLang("es")} lang="es">Español</button>
                    <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")} lang="en">English</button>
                </div>
            </div>

            <section className="credits-card credits-card--main" lang={lang} key={lang}>
                <header className="credits-card__head">
                    <span className="credits-card__icon" aria-hidden="true"><Spade className="credits-card__spade" alt="" /></span>
                    <span>
                        <span className="credits-card__tag">{t.tagProject}</span>
                        <h2 className="credits-card__title">Lounge</h2>
                    </span>
                </header>
                {t.lounge}

                <div className="credits-games">
                    <section className="credits-card credits-card--sub">
                        <header className="credits-card__head">
                            <span className="credits-card__icon" aria-hidden="true"><CardsIcon size={22} /></span>
                            <span>
                                <span className="credits-card__tag">{t.tagGame}</span>
                                <h3 className="credits-card__title">7-PK2</h3>
                            </span>
                        </header>
                        {t.cah(t.licenseUrl)}
                    </section>

                    <section className="credits-card credits-card--sub">
                        <header className="credits-card__head">
                            <span className="credits-card__icon" aria-hidden="true"><HatIcon size={22} /></span>
                            <span>
                                <span className="credits-card__tag">{t.tagGame}</span>
                                <h3 className="credits-card__title">{t.impostorName}</h3>
                            </span>
                        </header>
                        {t.impostor}
                    </section>
                </div>
            </section>
        </Table>
    )
}
