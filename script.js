
let rides = JSON.parse(localStorage.getItem("campusRides")) || [];

function showMessage() {
    alert("Welcome to CampusRide! Your journey starts here.");
}


function findRide() {

    let start = document.getElementById("start").value.trim().toLowerCase();
    let destination = document.getElementById("destination").value.trim().toLowerCase();
    let time = document.getElementById("travelTime").value;

    let results = document.getElementById("results");

    if (!start || !destination || !time) {
        results.innerHTML = "Please fill in all fields.";
        return;
    }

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
                <h3>${ride.start} → ${ride.destination}</h3>
                <p>Driver: ${ride.name}</p>
                <p>Time: ${ride.time}</p>
                <p>Vehicle: ${ride.vehicle}</p>
                <p>Available seats: ${ride.seats}</p>
            </div>
        `;

    });

}



function offerRide() {

    let name = document.getElementById("driverName").value;
    let start = document.getElementById("rideStart").value;
    let destination = document.getElementById("rideDestination").value;
    let time = document.getElementById("rideTime").value;
    let vehicle = document.getElementById("vehicle").value;
    let seats = document.getElementById("seats").value;

    let message = document.getElementById("offerMessage");

    if (!name || !start || !destination || !time || !vehicle || !seats) {
        message.innerText = "Please fill in all fields!";
        return;
    }

    if (Number(seats) < 1 || Number(seats) > 6) {
        message.innerText = "Please enter between 1 and 6 seats.";
        return;
    }

    let ride = {
        name: name,
        start: start,
        destination: destination,
        time: time,
        vehicle: vehicle,
        seats: Number(seats)
    };

    rides.push(ride);

localStorage.setItem("campusRides", JSON.stringify(rides));

message.innerText = "Ride published successfully!";

displayRides();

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
                <h3>${ride.start} → ${ride.destination}</h3>
                <p>Driver: ${ride.name}</p>
                <p>Time: ${ride.time}</p>
                <p>Vehicle: ${ride.vehicle}</p>
                <p>Available seats: ${ride.seats}</p>
            </div>
        `;

    });

}

