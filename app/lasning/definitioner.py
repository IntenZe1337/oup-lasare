"""Kontrollerade uppslagsformer för EBA/GL/2026/06, punkt 9."""

__version__ = "2026.12.19"

import re

# Kortformer som EBA anger i punkt 9. Index följer textens ordning i båda språken.
SHORT = {
    8: "ICAAP",
    9: "ILAAP",
    17: "OCR",
    18: "OLRR",
    21: "P1R",
    22: "P2G",
    23: "P2G-LR",
    24: "P2R",
    25: "P2R-LR",
    34: "TREA",
    35: "TSCR",
    36: "TSLRR",
}
SV = {
    1: [
        "tillsynsmyndighet"
        + s
        + " för bekämpning av penningtvätt och finansiering av terrorism"
        for s in ("en", "er", "erna")
    ],
    2: ["kapitalbuffertkravet", "kapitalbuffertkraven"],
    3: ["konsoliderande institutet", "konsoliderande institutets"],
    4: ["utjämningskapaciteten"],
    5: ["finansieringsrisken", "finansieringsrisker", "finansieringsriskerna"],
    6: ["utlåningen i utländsk valuta"],
    7: ["risken till följd av utlåning i utländsk valuta"],
    8: [
        "interna processen för bedömning av kapitalbehov",
        "interna processer för bedömning av kapitalbehov",
    ],
    9: ["intern likviditetsutvärderingsprocess"],
    10: ["institutens kategorier"],
    11: ["intradagslikviditeten"],
    12: ["intradagslikviditetsrisken", "intradagslikviditetsrisker"],
    13: [
        "makrotillsynskrav",
        "makrotillsynskraven",
        "makrotillsynsåtgärd",
        "makrotillsynsåtgärden",
        "makrotillsynsåtgärder",
        "makrotillsynsåtgärderna",
    ],
    14: ["väsentliga valutor"],
    15: [
        "risk" + s + " för penningtvätt och finansiering av terrorism"
        for s in ("en", "er", "erna")
    ],
    16: ["operativa motståndskraft", "operativa motståndskraften"],
    17: ["samlade kapitalkravet", "SKK"],
    # Punkt 295 har "totala" där EN uttryckligen anger OLRR.
    18: ["samlade bruttosoliditetskravet", "totala bruttosoliditetskravet"],
    19: [
        "samlad ÖUP-bedömning",
        "samlade ÖUP-bedömningen",
        "övergripande ÖUP-bedömningen",
        "bedömningen av ÖUP",
    ],
    20: ["samlade ÖUP-betyget"],
    21: ["kapitalbaskraven enligt pelare 1", "kapitalbaskrav enligt pelare 1"],
    22: ["riktlinjer inom ramen för pelare 2"],
    23: ["riktlinjer enligt pelare 2 för risken för alltför låg bruttosoliditet"],
    24: ["kraven enligt pelare 2", "krav inom pelare 2", "kraven inom pelare 2"],
    25: [
        "kraven enligt pelare 2 för risken för alltför låg bruttosoliditet",
        "pelare 2-krav för att täcka risken för alltför låg bruttosoliditet",
        "pelare 2-krav bör fastställas för att hantera risken "
        "för alltför låg bruttosoliditet",
    ],
    26: [
        "anseenderisken",
        "anseenderiskens",
        "anseenderisker",
        "anseenderiskerna",
        "ryktesrisk",
    ],
    27: ["riskaptiten", "riskaptitens"],
    28: ["riskbetyget", "riskbetygen"],
    29: ["kapitalriskerna", "kapitalrisk", "kapitalrisken"],
    30: ["likviditets- och finansieringsrisk" + s for s in ("", "en", "erna")],
    31: [
        "ÖUP-delar",
        "ÖUP-delarna",
        "ÖUP-delen",
        "ÖUP-element",
        "ÖUP-elementen",
        "ÖUP-elementet",
    ],
    32: ["referensmåttet", "referensmåtten"],
    33: [
        "överlevnadsperioden",
        "överlevnadsperioder",
        "minimiöverlevnadsperiod",
        "minimiöverlevnadsperioden",
    ],
    # Punkt 294 har detta uttryck i den passage som på engelska säger TREA.
    34: ["totala riskvägda exponeringsbeloppet", "riskvägt exponeringsbelopp"],
    35: ["totala ÖUP-kapitalkravet"],
    36: [
        "totalt ÖUP-bruttosoliditetskrav",
        "totala ÖUP-bruttosoliditetskravet",
        "totalt O\u0308 UP-bruttosoliditetskrav",
    ],
    37: ["ohedgade låntagarna"],
    38: ["bärkraftighetsbetyget", "bärkraftighetsbetygen"],
}
EN = {
    1: ["AML/CFT supervisors"],
    2: ["capital buffer requirement"],
    3: ["consolidating institutions"],
    5: ["funding risks"],
    7: ["FX lending risks"],
    10: ["institution's category", "institutions’ categories"],
    12: ["intraday liquidity risks"],
    13: [
        f"{pre}prudential {word}{ending}"
        for pre in ("macro", "macro-")
        for word in ("measure", "requirement")
        for ending in ("", "s")
    ],
    14: ["material currencies"],
    15: [
        "ML/TF risk",
        "ML/TF risks",
        "money laundering and terrorist financing risk",
        "money laundering and terrorist financing risks",
    ],
    17: ["overall capital requirements"],
    18: ["overall leverage ratio requirements"],
    19: ["overall SREP assessments"],
    20: ["overall SREP scores"],
    21: ["Pillar 1 own funds requirement"],
    24: ["Pillar 2 requirements"],
    25: [
        "Pillar 2 requirements " + pre + " the risk of excessive leverage"
        for pre in ("for", "to address", "to cover")
    ],
    26: ["reputational risks"],
    28: ["risk scores"],
    29: ["risk to capital"],
    30: [
        "liquidity and funding risk",
        "liquidity and funding risks",
        "liquidity/funding risk",
    ],
    31: ["SREP elements"],
    32: ["supervisory benchmark"],
    33: ["survival periods"],
    37: ["unhedged borrower"],
    38: ["viability scores"],
}


def definitions(lang, record, pages):
    """Term-id, synligt uttryck och första PDF-sidan, aldrig ett påhittat led."""
    result = []
    terms = record["text"].split("\n\n")[1:]
    assert len(terms) == 38
    for i, text in enumerate(terms, 1):
        m = re.match(r"^[^”‘]*[”‘](.*?)[”’](?=\s+(?:är|eller|or|means|mean)\b)", text)
        assert m
        term = m[1]
        aliases = (SV if lang == "sv" else EN).get(i, []).copy()
        if i in SHORT:
            assert SHORT[i] in text and (
                "(" + SHORT[i] + ")" in term or SHORT[i] in text[: len(term) + 21]
            ), (i, term)
            aliases.insert(0, SHORT[i])
            if term.endswith(")"):
                aliases.append(term.rsplit(" (", 1)[0])
        (page,) = (
            p
            for p in range(record["page"], record["end"] + 1)
            if "".join(text.split())[:28] in "".join(pages[p].split())
        )
        result.append(dict(id=f"p9-def{i:02d}", term=term, page=page, aliases=aliases))
    return result
