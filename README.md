# Emotions in 22 People Around a Ball

> A Data Humanism project: a personal diary of 13 football matches turned into an interactive web page that shows how goals, fantasy football players and the score relate to my engagement and my mood after each match.

## TL;DR
- **Problem:** what makes a football match feel engaging to me, and does my mood after the final whistle follow the score?
- **Approach:** log 13 matches watched between 21 February and 7 March 2026 (score, fantasy players on the pitch, self-rated engagement, post-match mood), explore them in a notebook and draw them, in a Dear Data spirit, as a hand-made visual language: bubbles for goals, player figures for fantasy players, colour for mood, a pitch view for each match.
- **Result:** total goals and engagement have r = 0.73 over the 13 matches, while my fantasy players have only r = 0.24. Sad matches average an engagement of 6.0 and Neutral ones 3.7, so mood and engagement are different things.
- **Stack:** Python (pandas, matplotlib, seaborn, Jupyter), JavaScript (SVG), HTML/CSS on GitHub Pages, LaTeX.

## Demo
- Interactive page: https://mturco3.github.io/football-emotions-data-humanism/
- Report: [Report/report.pdf](Report/report.pdf)

![Interactive page: emotional season scatterplot, match pitch and legend](Images/site_overview.png)

Each bubble is a match: height is engagement, colour is mood, the dots inside are goals and the figures under the axis are my fantasy players. Selecting a match draws it on the pitch with its team badges, goals and fantasy players.

## Data
`Data/match_diary.csv`: 13 rows, one per match, recorded by me. Column names and mood labels are in Italian, as recorded; the notebook renames them at load time.

| Column (raw) | Renamed to | Content |
|--------------|------------|---------|
| Casa, Ospite, Data | home, away, date | Match and date (dd/mm/yyyy) |
| Gol Casa, Gol Ospite | home_goals, away_goals | Final score |
| Fantacalcio Casa, Fantacalcio Ospite | home_fantasy_players, away_fantasy_players | My fantasy football (Fantacalcio) players in each team |
| Livello di Coinvolgimento | engagement | Self-rated engagement, 1-10 |
| Stato post Partita | emotion | Mood after the match: Triste (Sad), Neutro (Neutral), Felice (Happy), Divertito (Entertained) |

## Approach
1. **Collection:** I filled in one row right after each match, using the same scales for every match.
2. **Notebook** (`main.ipynb`): load and translate the data, check it, then plot an emotion timeline, the match-index scatterplot used on the page, correlations, engagement by goals, mood, outcome, team, day and goal margin, and two creative views (an emotional compass and a "data loom").
3. **Interactive page** (`Platform/`): vanilla HTML, CSS and JavaScript drawing SVG charts from the diary values. Three sections: the emotional season with a pitch view per match, data analysis charts, and statistics for each team.
4. **Report** (`Report/report.tex`): the design choices and the findings, with exports of the page.

## Results
13 matches, values from `main.ipynb`.

| Finding | Value |
|---------|-------|
| Correlation: total goals vs engagement | r = 0.73 |
| Correlation: fantasy players vs engagement | r = 0.24 |
| Average goals: Entertained matches / Neutral matches | 4.3 / 1.0 |
| Average engagement: Sad matches / Neutral matches | 6.0 / 3.7 |
| Matches with engagement of 6 or more | 10 of 13 |
| Average engagement: draws / one-goal margin / wider margins | 5.0 (n = 3) / 7.1 (n = 7) / 7.0 (n = 3) |

![Engagement against total goals, with regression line](Images/engagement_vs_goals.png)

The two matches without any of my fantasy players (Inter vs Bodo Glimt, Juventus vs Galatasaray) still scored 8 and 10, and the four away wins split evenly between Sad and Happy: mood depends on expectations, not only on who wins.

## How to run
```bash
git clone https://github.com/Mturco3/football-emotions-data-humanism.git
cd football-emotions-data-humanism
python -m venv .venv
.venv\Scripts\activate            # Windows; on macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
jupyter nbconvert --to notebook --execute --inplace main.ipynb
```
The notebook saves its figures to `Images/`. To view the page locally: `python -m http.server --directory Platform` and open http://localhost:8000. The report is compiled with `latexmk -pdf report.tex` inside `Report/`.

## Project structure
```
main.ipynb                   # analysis and figures
Data/match_diary.csv         # the match diary
Images/                      # notebook figures and page screenshot
Platform/                    # interactive page (GitHub Pages): index.html, script.js, styles.css, team badges
Report/                      # LaTeX report, PDF and page exports
.github/workflows/static.yml # deploys Platform/ to GitHub Pages
requirements.txt
```

## Limitations and next steps
- **Small sample:** 13 matches over 15 days, so the correlations are descriptive and not statistically robust.
- **Self-rated scales:** engagement and mood are my own ratings, recorded by one viewer; they describe my experience, not football fans in general.
- **Data hardcoded in the page:** `Platform/script.js` holds its own copy of the diary values (checked against the CSV), so a new match has to be added in both places.
- **Next steps:** keep the diary for a full season and load the CSV in the page instead of hardcoding it.

## Authors
Michele Turco, Data Visualization course project (LUISS, 2026).

## License
No license has been chosen yet.
