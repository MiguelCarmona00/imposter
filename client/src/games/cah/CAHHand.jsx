import { useEffect, useRef, useState } from 'react'
import { BackIcon, NextIcon, CheckIcon } from '../../ui'

const VIEW_KEY = "lounge_handView"

// Carta en blanco: misma constante que BLANK_CARD_ID en server/games/cah/constants.js
const BLANK_ID = "BLANK"
const BLANK_MAX = 90

function readView() {
    try { return localStorage.getItem(VIEW_KEY) === "fan" ? "fan" : "list" } catch { return "list" }
}
function saveView(v) {
    try { localStorage.setItem(VIEW_KEY, v) } catch { /* sin almacenamiento: solo dura esta sesión */ }
}

// Carta en blanco: el jugador escribe lo que quiera. Siempre está en la mano
// (es la undécima), no se gasta al jugarla y no se puede descartar.
function BlankCard({ className = "", selected, discardMode, mark, text, onText, onToggle }) {
    return (
        <div className={`white-card blank-card ${selected ? "is-selected" : ""} ${discardMode ? "is-locked" : ""} ${className}`}>
            <button
                type="button"
                className="blank-card__toggle"
                aria-pressed={selected}
                disabled={discardMode}
                onClick={onToggle}
            >
                <span className="blank-card__label">
                    {discardMode
                        ? "Carta en blanco · no se descarta"
                        : selected ? "Carta en blanco" : "Carta en blanco · toca para escribir"}
                </span>
                {mark}
            </button>
            {selected && !discardMode && (
                <>
                    <textarea
                        className="blank-card__input"
                        aria-label="Texto de tu carta en blanco"
                        value={text}
                        maxLength={BLANK_MAX}
                        rows={3}
                        autoFocus
                        onChange={(e) => onText(e.target.value)}
                    />
                    <span className="blank-card__count">{text.length}/{BLANK_MAX}</span>
                </>
            )}
        </div>
    )
}

// Mano del jugador con dos vistas:
//  - Lista: todas las cartas en cuadrícula, para verlas de un vistazo.
//  - Abanico: carrusel recto, una carta grande en el centro y las vecinas a los lados.
// Se recuerda la vista elegida en el navegador.
export default function CAHHand({ hand, pick, hasDiscarded, onSubmit, onDiscard }) {
    const cards = hand || []
    // Las 10 del mazo + la carta en blanco al final
    const allCards = [...cards, { id: BLANK_ID, blank: true }]

    const [view, setView] = useState(readView)
    const [selected, setSelected] = useState([])
    const [blankText, setBlankText] = useState("")
    const [discardMode, setDiscardMode] = useState(false)
    const [discardSelected, setDiscardSelected] = useState([])
    const [index, setIndex] = useState(0)
    const [direction, setDirection] = useState("")
    // "play" | "discard" mientras dura la animación de salida de las cartas
    const [leaving, setLeaving] = useState(null)
    const leaveTimer = useRef(null)
    useEffect(() => () => clearTimeout(leaveTimer.current), [])
    const touchX = useRef(null)

    // La carta en blanco no cuenta para el descarte
    const maxDiscardable = Math.max(0, cards.length - pick)
    const safeIndex = Math.min(index, allCards.length - 1)
    const blankSelected = selected.includes(BLANK_ID)
    const canPlay = selected.length === pick && (!blankSelected || blankText.trim().length > 0)

    const changeView = (v) => { setView(v); saveView(v) }

    const toggleCard = (cardId) => {
        if (discardMode) {
            if (cardId === BLANK_ID) return
            setDiscardSelected(prev => {
                if (prev.includes(cardId)) return prev.filter(id => id !== cardId)
                if (prev.length >= maxDiscardable) return prev
                return [...prev, cardId]
            })
            return
        }
        setSelected(prev => {
            if (prev.includes(cardId)) return prev.filter(id => id !== cardId)
            // Si ya hay tantas como pide la ronda, sustituye la más antigua
            if (prev.length >= pick) return [...prev.slice(1), cardId]
            return [...prev, cardId]
        })
    }

    const go = (delta) => {
        setDirection(delta > 0 ? "from-right" : "from-left")
        setIndex((safeIndex + delta + allCards.length) % allCards.length)
    }

    const startDiscard = () => { setSelected([]); setDiscardSelected([]); setDiscardMode(true) }
    const cancelDiscard = () => { setDiscardSelected([]); setDiscardMode(false) }
    // Las cartas salen animadas y, al terminar la animación, se avisa al servidor.
    const confirmDiscard = () => {
        if (discardSelected.length === 0 || leaving) return
        const ids = discardSelected
        setLeaving("discard")
        leaveTimer.current = setTimeout(() => {
            onDiscard(ids)
            setDiscardSelected([])
            setDiscardMode(false)
            setIndex(0)
            setLeaving(null)
        }, 380)
    }

    const playCards = () => {
        if (!canPlay || leaving) return
        const ids = selected
        const text = blankSelected ? blankText.trim() : undefined
        setLeaving("play")
        leaveTimer.current = setTimeout(() => onSubmit(ids, text), 420)
    }

    const isMarked = (id) => discardMode ? discardSelected.includes(id) : selected.includes(id)
    const order = (id) => (!discardMode && pick > 1) ? selected.indexOf(id) + 1 : 0
    const cardClass = (id) => {
        if (!isMarked(id)) return ""
        if (leaving === "play") return "is-selected is-flying"
        if (leaving === "discard") return "is-discarding is-tossing"
        return discardMode ? "is-discarding" : "is-selected"
    }

    const renderMark = (id) => {
        if (!isMarked(id)) return null
        if (discardMode) return <span className="card-check card-check--danger" aria-hidden="true">✕</span>
        return <span className="card-check" aria-hidden="true">{order(id) || <CheckIcon size={14} />}</span>
    }

    const renderBlank = (extraClass = "") => (
        <BlankCard
            key={BLANK_ID}
            className={`${extraClass} ${leaving === "play" && blankSelected ? "is-flying" : ""}`}
            selected={blankSelected}
            discardMode={discardMode}
            mark={renderMark(BLANK_ID)}
            text={blankText}
            onText={setBlankText}
            onToggle={() => toggleCard(BLANK_ID)}
        />
    )

    const center = allCards[safeIndex]
    const left = allCards[(safeIndex - 1 + allCards.length) % allCards.length]
    const right = allCards.length > 2 ? allCards[(safeIndex + 1) % allCards.length] : null
    const sideText = (c) => c.blank ? "Carta en blanco" : c.text

    let playLabel = pick > 1 ? `Jugar cartas (${selected.length}/${pick})` : "Jugar carta"
    if (selected.length === pick && blankSelected && !blankText.trim()) playLabel = "Escribe tu carta en blanco"

    return (
        <>
            <div className="spread" style={{ alignItems: "center" }}>
                <h2 className="section-title">
                    {discardMode
                        ? <>Descartar <span>· {discardSelected.length} de {maxDiscardable}</span></>
                        : <>Tu mano <span>· {allCards.length}{pick > 1 ? ` · elige ${pick} (${selected.length}/${pick})` : ""}</span></>}
                </h2>
                <div className="segmented" role="group" aria-label="Vista de la mano">
                    <button type="button" aria-pressed={view === "list"} onClick={() => changeView("list")}>Lista</button>
                    <button type="button" aria-pressed={view === "fan"} onClick={() => changeView("fan")}>Abanico</button>
                </div>
            </div>

            {discardMode && (
                <p className="muted small">Toca las cartas que no quieras. Te llegarán otras nuevas en la próxima ronda.</p>
            )}

            {view === "list" ? (
                <div className={`hand-list hand-list--grid ${leaving ? "is-leaving" : ""}`}>
                    {cards.map(card => (
                        <button
                            key={card.id}
                            type="button"
                            className={`white-card ${cardClass(card.id)}`}
                            aria-pressed={isMarked(card.id)}
                            onClick={() => toggleCard(card.id)}
                        >
                            <span>{card.text}</span>
                            {renderMark(card.id)}
                        </button>
                    ))}
                    {renderBlank()}
                </div>
            ) : (
                <>
                    <div
                        className="carousel"
                        onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
                        onTouchEnd={(e) => {
                            if (touchX.current === null) return
                            // No cambiar de carta al deslizar dentro del texto de la carta en blanco
                            if (e.target && e.target.tagName === "TEXTAREA") { touchX.current = null; return }
                            const dx = e.changedTouches[0].clientX - touchX.current
                            touchX.current = null
                            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
                        }}
                    >
                        {left && (
                            <button type="button" className="carousel__side carousel__side--left" onClick={() => go(-1)} aria-label="Carta anterior">
                                {sideText(left)}
                            </button>
                        )}
                        {right && (
                            <button type="button" className="carousel__side carousel__side--right" onClick={() => go(1)} aria-label="Carta siguiente">
                                {sideText(right)}
                            </button>
                        )}
                        {center && (center.blank ? renderBlank(`carousel__center ${direction}`) : (
                            <button
                                key={center.id}
                                type="button"
                                className={`carousel__center ${direction} ${cardClass(center.id)}`}
                                aria-pressed={isMarked(center.id)}
                                onClick={() => toggleCard(center.id)}
                            >
                                <span>{center.text}</span>
                                <span className="carousel__hint" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                                    {isMarked(center.id)
                                        ? (discardMode ? "Para descartar" : pick > 1 ? `Elegida (${order(center.id)}ª)` : "Elegida")
                                        : (discardMode ? "Toca para descartar" : "Toca para elegir")}
                                    {renderMark(center.id)}
                                </span>
                            </button>
                        ))}
                    </div>
                    <div className="carousel__nav">
                        <button type="button" className="round-btn" onClick={() => go(-1)} aria-label="Carta anterior"><BackIcon /></button>
                        <span style={{ fontSize: 14, fontWeight: 700, minWidth: 56, textAlign: "center" }} aria-live="polite">
                            {safeIndex + 1} / {allCards.length}
                        </span>
                        <button type="button" className="round-btn" onClick={() => go(1)} aria-label="Carta siguiente"><NextIcon /></button>
                    </div>
                </>
            )}

            <div className="sticky-actions">
                {discardMode ? (
                    <div className="row">
                        <button type="button" className="btn btn--auto" onClick={cancelDiscard}>Cancelar</button>
                        <button type="button" className="btn btn--danger" disabled={discardSelected.length === 0 || !!leaving} onClick={confirmDiscard}>
                            Descartar {discardSelected.length > 0 ? `(${discardSelected.length})` : ""}
                        </button>
                    </div>
                ) : (
                    <div className="row">
                        {!hasDiscarded && maxDiscardable > 0 && (
                            <button type="button" className="btn btn--auto" onClick={startDiscard}>Descartar</button>
                        )}
                        <button
                            type="button"
                            className="btn btn--primary"
                            disabled={!canPlay || !!leaving}
                            onClick={playCards}
                        >
                            {playLabel}
                        </button>
                    </div>
                )}
            </div>
        </>
    )
}
