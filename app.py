
from flask import Flask, render_template, jsonify, request
import sqlite3

app = Flask(__name__)


# Connect to database
def get_db_connection():
    conn = sqlite3.connect("campusride.db")
    conn.row_factory = sqlite3.Row
    return conn


# Create database table
def init_db():
    conn = get_db_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS rides (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            start TEXT NOT NULL,
            destination TEXT NOT NULL,
            time TEXT NOT NULL,
            vehicle TEXT NOT NULL,
            seats INTEGER NOT NULL
        )
    """)

    conn.commit()
    conn.close()


@app.route("/")
def home():
    return render_template("index.html")


# Get all rides
@app.route("/api/rides")
def get_rides():
    conn = get_db_connection()
    rides = conn.execute("SELECT * FROM rides").fetchall()
    conn.close()

    return jsonify([dict(ride) for ride in rides])


# Add a ride
@app.route("/api/rides", methods=["POST"])
def add_ride():
    data = request.get_json()

    if not data:
        return jsonify({"message": "Invalid ride data"}), 400

    try:
        seats = int(data["seats"])

        if not 1 <= seats <= 6:
            return jsonify({"message": "Seats must be between 1 and 6"}), 400

        conn = get_db_connection()

        cursor = conn.execute("""
            INSERT INTO rides
            (name, start, destination, time, vehicle, seats)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            data["name"],
            data["start"],
            data["destination"],
            data["time"],
            data["vehicle"],
            seats
        ))

        conn.commit()

        new_ride = conn.execute(
            "SELECT * FROM rides WHERE id = ?",
            (cursor.lastrowid,)
        ).fetchone()

        conn.close()

        return jsonify({
            "message": "Ride added successfully!",
            "ride": dict(new_ride)
        }), 201

    except (KeyError, TypeError, ValueError):
        return jsonify({"message": "Please provide valid ride details"}), 400


# Delete a ride
@app.route("/api/rides/<int:ride_id>", methods=["DELETE"])
def delete_ride(ride_id):
    conn = get_db_connection()

    cursor = conn.execute(
        "DELETE FROM rides WHERE id = ?",
        (ride_id,)
    )

    conn.commit()
    conn.close()

    if cursor.rowcount == 0:
        return jsonify({"message": "Ride not found"}), 404

    return jsonify({
        "message": "Ride cancelled successfully!"
    })


if __name__ == "__main__":
    init_db()
    print("Starting CampusRide...")
    app.run(debug=True)

@app.route("/api/rides/<int:ride_id>", methods=["PUT"])
def update_ride(ride_id):

    data = request.get_json()

    if not data:
        return jsonify({"message": "Invalid ride data"}), 400

    try:
        seats = int(data["seats"])

        if not 1 <= seats <= 6:
            return jsonify({"message": "Seats must be between 1 and 6"}), 400

        conn = get_db_connection()

        cursor = conn.execute("""
            UPDATE rides
            SET name = ?, start = ?, destination = ?,
                time = ?, vehicle = ?, seats = ?
            WHERE id = ?
        """, (
            data["name"],
            data["start"],
            data["destination"],
            data["time"],
            data["vehicle"],
            seats,
            ride_id
        ))

        conn.commit()
        conn.close()

        if cursor.rowcount == 0:
            return jsonify({"message": "Ride not found"}), 404

        return jsonify({"message": "Ride updated successfully!"})

    except (KeyError, TypeError, ValueError):
        return jsonify({"message": "Invalid ride details"}), 400