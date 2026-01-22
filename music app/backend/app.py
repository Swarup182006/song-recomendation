from flask import Flask, request, jsonify, render_template
import pandas as pd
import os

app = Flask(__name__)

#  CSV path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
csv_path = os.path.join(BASE_DIR, "songs.csv")

df = pd.read_csv(csv_path)

# Clean column names
df.columns = df.columns.str.strip()

# string values (spaces remove)
for col in ["song_name", "artist", "mood", "youtube_id"]:
    df[col] = df[col].astype(str).str.strip()

# Make mood lowercase
df["mood"] = df["mood"].str.lower()

# popularity numeric
if "popularity" in df.columns:
    df["popularity"] = pd.to_numeric(df["popularity"], errors="coerce").fillna(0)
else:
    df["popularity"] = 0


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/recommend", methods=["POST"])
def recommend():
    data = request.get_json() or {}

    mood = str(data.get("mood", "")).lower().strip()
    query = str(data.get("query", "")).lower().strip()

    # Filter by mood
    filtered = df[df["mood"] == mood]

    # Search filter
    if query:
        filtered = filtered[
            filtered["song_name"].str.lower().str.contains(query, na=False) |
            filtered["artist"].str.lower().str.contains(query, na=False)
        ]

    #  Sort by popularity
    filtered = filtered.sort_values(by="popularity", ascending=False)

    songs = filtered.head(10).to_dict(orient="records")

    #  frontend expects { "songs": [...] }
    return jsonify({"songs": songs})


@app.route("/health", methods=["GET"])
def health_check():
    return jsonify({"songs": songs})



if __name__ == "__main__":
    app.run(debug=True, port=8000)
