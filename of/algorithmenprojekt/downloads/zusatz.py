"""Zusatzfunktionen für Testlisten und Visualisierungen der Algorithmusprojekte."""
import random


def liste_erstellen(anzahl, anordnung="zufaellig"):
    """Erstellt bei jedem Aufruf eine neue Testliste ohne festen Zufallsstart.

    Anordnungen: aufsteigend, absteigend, zufaellig, wiederholend.
    Die ersten drei verwenden die Werte von 0 bis anzahl - 1.
    Wiederholend verwendet die Werte 0 bis 4 (zyklisch, dann gemischt).
    Für zufaellig und wiederholend wird bei jedem Aufruf neu gemischt.
    Für faire Vergleiche die Ausgangsliste einmal erzeugen und jeder
    Variante eine eigene Kopie mit ausgangsliste[:] übergeben.
    """
    if type(anzahl) is not int or anzahl < 0:
        raise ValueError("anzahl muss eine nicht negative ganze Zahl sein.")
    if anordnung not in ("aufsteigend", "absteigend", "zufaellig", "wiederholend"):
        raise ValueError("Anordnung: aufsteigend, absteigend, zufaellig oder wiederholend.")
    if anordnung == "wiederholend":
        liste = [position % 5 for position in range(anzahl)]
    else:
        liste = list(range(anzahl))
    if anordnung == "absteigend":
        liste.reverse()
    elif anordnung in ("zufaellig", "wiederholend"):
        random.shuffle(liste)
    return liste


def ziffernliste_erstellen(darstellung):
    """Bereitet bin()/hex()-Ausgaben als Ziffernliste für Testfunktionen auf.

    Beispiele:
        ziffernliste_erstellen(bin(11))  -> [1, 0, 1, 1]
        ziffernliste_erstellen("0b1011") -> [1, 0, 1, 1]
        ziffernliste_erstellen(hex(31))  -> [1, 15]

    Erwartet eine nicht negative Darstellung mit 0b- oder 0x-Präfix.
    Hexadezimale Ziffern a bis f werden zu den ganzen Zahlen 10 bis 15.
    Dieser Baustein dient nur zum Testen, nicht als eigener Algorithmus.
    """
    if not isinstance(darstellung, str):
        raise ValueError("Übergeben Sie Text, z.B. bin(11) oder '0b1011'.")
    praefix = darstellung[:2].lower()
    if praefix == "0b":
        basis = 2
    elif praefix == "0x":
        basis = 16
    else:
        raise ValueError("Erwartet wird eine nicht negative Darstellung mit 0b oder 0x.")
    if len(darstellung) == 2:
        raise ValueError("Nach dem Präfix muss mindestens eine Ziffer stehen.")
    erlaubte_zeichen = "01" if basis == 2 else "0123456789abcdef"
    ziffern = []
    for zeichen in darstellung[2:]:
        if zeichen.lower() not in erlaubte_zeichen:
            raise ValueError("Die Darstellung enthält eine ungültige Ziffer.")
        ziffern.append(int(zeichen, basis))
    return ziffern


def liste_darstellen(liste, titel = "Säulendiagramm", sekunden_warten = 0.2):
    import matplotlib.pyplot as plt
    import numpy as np
    from IPython import display

    # Den Output der aktuellen Zelle (des Jupyter Notebooks) löschen
    # parameter wait=True: warten, bis der neue Output bereitsteht
    display.clear_output(wait=True)
        
    # Balkenindex (x-Koordinaten der Balken)
    anzahl_elemente=len(liste)
    bar_index = np.arange(anzahl_elemente)
    # Balkenbreite (1 bedeutet bis zum nächsten Balken)
    bar_width = 0.5

    # Titel
    plt.title(titel)

    # Keine besondere Beschriftung der x- und y-Achsen:
    # plt.xticks und plt.yticks nicht definieren

    # Balkendiagramm
    plt.bar(bar_index, height=liste, width=bar_width, color='blue')

    # Plot anzeigen 
    plt.show()
    
    # kurz warten, weil sonst nichts sichtbar
    plt.pause(sekunden_warten)
    
# Mergesort: Da es verschachtelte Listen gibt, muss die Liste zuerst flachgedrückt werden:
def liste_flach_darstellen(liste, titel = "Säulendiagramm", sekunden_warten = .2):

    liste_flach = []
    for teilliste in liste:
        for element in teilliste:
            liste_flach.append(element)

    liste_darstellen(liste_flach, titel, sekunden_warten)

# Suchalgorithmen: bisherige Aufrufe bleiben gültig.
def liste_darstellen_suche(liste, links, rechts=-1, titel="Säulendiagramm",
                           sekunden_warten=0.2, gefunden=-1, suchbereich=False):
    """Zeigt Prüfposition bzw. Suchbereich; ausgeschlossene Werte sind grau.

    suchbereich=True kennzeichnet die binäre Suche auch bei leerem Bereich
    (z.B. links=0, rechts=-1). Ohne Bereich ist links die aktuelle Position.
    """
    import matplotlib.pyplot as plt
    from IPython import display

    display.clear_output(wait=True)
    fig, ax = plt.subplots()
    ist_bereich = suchbereich or rechts >= 0
    farben = []
    for position in range(len(liste)):
        ausgeschlossen = ist_bereich and not links <= position <= rechts
        farben.append("lightgray" if ausgeschlossen else "blue")
    aktuelle_position = (links + rechts) // 2 if ist_bereich else links
    gueltig = (not ist_bereich or links <= rechts) and 0 <= aktuelle_position < len(liste)
    if gueltig:
        farben[aktuelle_position] = "lightskyblue"
        ax.axvspan(aktuelle_position - 0.4, aktuelle_position + 0.4,
                   color="lightskyblue", alpha=0.25)
    if 0 <= gefunden < len(liste):
        farben[gefunden] = "red"
    ax.bar(range(len(liste)), liste, width=0.5, color=farben)
    ax.set_title(titel)
    ax.set_xticks(range(len(liste)))
    ax.set_xlabel("Position")
    if ist_bereich and links <= rechts:
        # Beschriftungen zusammenfassen, wenn Grenzen und Mitte zusammenfallen.
        beschriftungen = {}
        for position, name in ((links, "links"), (aktuelle_position, "Mitte"), (rechts, "rechts")):
            if 0 <= position < len(liste):
                if position in beschriftungen:
                    beschriftungen[position] = beschriftungen[position] + " / " + name
                else:
                    beschriftungen[position] = name
        for position, name in beschriftungen.items():
            ax.text(position, 1.02, name, transform=ax.get_xaxis_transform(),
                    ha="center", va="bottom", fontsize=9, rotation=45)
        ax.set_title(titel, pad=60)
        fig.subplots_adjust(top=0.70)
    display.display(fig)
    plt.close(fig)
    plt.pause(sekunden_warten)


def liste_darstellen_insertion(liste, einfuegeplatz, gespeicherter_wert=None,
                               speicher_position=None, titel="Insertion Sort",
                               sekunden_warten=0.2):
    """Säulen und gespeicherter Wert unter seiner ursprünglichen Position.

    Nach dem Wiedereinfügen gespeicherter_wert=None übergeben.
    speicher_position bleibt während eines Durchgangs unverändert.
    """
    import matplotlib.pyplot as plt
    from IPython import display

    display.clear_output(wait=True)
    fig, ax = plt.subplots()
    ax.bar(range(len(liste)), liste, width=0.5, color="blue")
    if 0 <= einfuegeplatz < len(liste):
        ax.axvspan(einfuegeplatz - 0.4, einfuegeplatz + 0.4,
                   color="mediumpurple", alpha=0.15)
    if gespeicherter_wert is not None:
        if speicher_position is None:
            speicher_position = einfuegeplatz
        ax.text(speicher_position, -0.25, str(gespeicherter_wert),
                transform=ax.get_xaxis_transform(), ha="center", va="top",
                bbox=dict(boxstyle="round,pad=0.4", facecolor="#fff0c9", edgecolor="#9a690a"))
        ax.text(0.5, -0.48, "Zwischengespeichert", transform=ax.transAxes,
                ha="center", va="top")
    ax.set_title(titel)
    ax.set_xticks(range(len(liste)))
    ax.set_xlabel("Position")
    if liste:
        ax.set_xlim(-0.6, len(liste) - 0.4)
    fig.subplots_adjust(bottom=0.38)
    display.display(fig)
    plt.close(fig)
    plt.pause(sekunden_warten)


def stellen_darstellen(stellenwerte, ziffern, aktuelle_position=-1,
                       titel="Zahlensysteme", rest=None, beitrag=None,
                       summe=None, sekunden_warten=0.2):
    """Zwei gleich lange Listen; aktuelle Stelle und optionale Zwischenwerte."""
    import matplotlib.pyplot as plt
    from IPython import display

    if len(stellenwerte) != len(ziffern) or not ziffern:
        raise ValueError("stellenwerte und ziffern müssen gleich lang und nicht leer sein.")
    display.clear_output(wait=True)
    fig, ax = plt.subplots(figsize=(max(7, len(ziffern) * 0.8), 3.4))
    ax.axis("off")
    ax.set_title(titel)
    table = ax.table(cellText=[stellenwerte, ziffern],
                     rowLabels=["Stellenwerte", "Ziffern"],
                     colLabels=[str(i) for i in range(len(ziffern))],
                     cellLoc="center", loc="center")
    table.auto_set_font_size(False)
    table.set_fontsize(11)
    table.scale(1, 2)
    if 0 <= aktuelle_position < len(ziffern):
        for zeile in (1, 2):
            table[(zeile, aktuelle_position)].set_facecolor("lightskyblue")
    infos = []
    for name, wert in (("Rest", rest), ("Beitrag", beitrag), ("Summe", summe)):
        if wert is not None:
            infos.append(name + ": " + str(wert))
    ax.text(0, 0.03, " · ".join(infos), transform=ax.transAxes)
    fig.tight_layout()
    display.display(fig)
    plt.close(fig)
    plt.pause(sekunden_warten)
