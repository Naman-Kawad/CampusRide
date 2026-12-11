
let rides = [];

function showMessage() {
    alert("Welcome to CampusRide! Your journey starts here.");
}


async function findRide() {

    let start = document.getElementById("start").value.trim().toLowerCase();
    let destination = document.getElementById("destination").value.trim().toLowerCase();
    let time = document.getElementById("travelTime").value;

    let results = document.getElementById("results");

    if (!start || !destination || !time) {
        results.innerHTML = "Please fill in all fields.";
        return;
    }

    try {

        let response = await fetch("/api/rides");

        if (!response.ok) {
            throw new Error("Could not fetch rides");
        }

        rides = await response.json();

        let matches = rides.filter(function(ride) {

            return ride.start.toLowerCase() === start &&
                   ride.destination.toLowerCase() === destination &&
                   ride.time === time;

        });

        if (matches.length === 0) {
            results.innerHTML = "<p>No matching rides found.</p>";
            return;
        }

        results.innerHTML = "<h3>Matching Rides</h3>";

        matches.forEach(function(ride) {

            results.innerHTML += `
                <div class="ride-card">
                    <h3>Ride #${ride.id}</h3>
                    <h3>${ride.start} → ${ride.destination}</h3>
                    <p>Driver: ${ride.name}</p>
                    <p>Time: ${ride.time}</p>
                    <p>Vehicle: ${ride.vehicle}</p>
                    <p>Available seats: ${ride.seats}</p>
                </div>
            `;

        });

    } catch (error) {

        results.innerHTML = "<p>Unable to connect to server.</p>";
        console.error(error);

    }
}



async function offerRide() {

    let name = document.getElementById("driverName").value.trim();
    let start = document.getElementById("rideStart").value.trim();
    let destination = document.getElementById("rideDestination").value.trim();
    let time = document.getElementById("rideTime").value;
    let vehicle = document.getElementById("vehicle").value;
    let seats = Number(document.getElementById("seats").value);

    let message = document.getElementById("offerMessage");

    if (!name || !start || !destination || !time || !vehicle || !seats) {
        message.innerText = "Please fill in all fields!";
        return;
    }

    if (seats < 1 || seats > 6) {
        message.innerText = "Please enter between 1 and 6 seats.";
        return;
    }

    let ride = {
        name: name,
        start: start,
        destination: destination,
        time: time,
        vehicle: vehicle,
        seats: seats
    };

    try {

        let response = await fetch("/api/rides", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(ride)
        });

        let data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not publish ride.");
        }

        rides.push(data.ride);

        message.innerText = "Ride published successfully!";

        displayRides();

    } catch (error) {

        message.innerText = "Error connecting to server. Please try again.";
        console.error(error);

    }
}
function displayRides() {

    let results = document.getElementById("results");

    results.innerHTML = "";

    if (rides.length === 0) {
        results.innerHTML = "<p>No rides available yet.</p>";
        return;
    }

    rides.forEach(function(ride) {

        results.innerHTML += `
            <div class="ride-card">
                <h3>Ride #${ride.id}</h3>
                <h3>${ride.start} → ${ride.destination}</h3>
                <p>Driver: ${ride.name}</p>
                <p>Time: ${ride.time}</p>
                <p>Vehicle: ${ride.vehicle}</p>
                <p>Available seats: ${ride.seats}</p>
                <button onclick="editRide(${ride.id})">
                    Edit Ride
                </button>
                <button onclick="cancelRide(${ride.id})">
                    Cancel Ride
                </button>
            </div>
        `;

    });

}
window.onload = function() {
    loadRides();
};
async function loadRides() {

    try {

        let response = await fetch("/api/rides");

        if (!response.ok) {
            throw new Error("Could not load rides");
        }

        rides = await response.json();

        displayRides();

    } catch (error) {

        console.error("Error loading rides:", error);

    }
}
async function cancelRide(rideId) {

    let confirmCancel = confirm("Are you sure you want to cancel this ride?");

    if (!confirmCancel) return;

    try {
        let response = await fetch(`/api/rides/${rideId}`, {
            method: "DELETE"
        });

        let data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        alert(data.message);
        await loadRides();

    } catch (error) {
        alert("Unable to cancel ride.");
        console.error(error);
    }
}
async function editRide(rideId) {

    let ride = rides.find(r => r.id === rideId);

    if (!ride) return;

    let name = prompt("Enter driver name:", ride.name);
    if (name === null) return;

    let start = prompt("Enter starting point:", ride.start);
    if (start === null) return;

    let destination = prompt("Enter destination:", ride.destination);
    if (destination === null) return;

    let time = prompt("Enter travel time:", ride.time);
    if (time === null) return;

    let vehicle = prompt("Enter vehicle:", ride.vehicle);
    if (vehicle === null) return;

    let seats = prompt("Enter available seats:", ride.seats);
    if (seats === null) return;

    seats = Number(seats);

    if (!name.trim() || !start.trim() || !destination.trim() ||
        !time.trim() || !vehicle.trim() ||
        !Number.isInteger(seats) || seats < 1 || seats > 6) {

        alert("Please enter valid ride details.");
        return;
    }

    let updatedRide = {
        name: name.trim(),
        start: start.trim(),
        destination: destination.trim(),
        time: time.trim(),
        vehicle: vehicle.trim(),
        seats: seats
    };

    try {

        let response = await fetch(`/api/rides/${rideId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedRide)
        });

        let data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        alert("Ride updated successfully!");

        await loadRides();

    } catch (error) {

        alert("Unable to update ride.");
        console.error(error);

    }
}