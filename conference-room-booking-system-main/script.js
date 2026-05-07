// ================= BACKEND URL =================
const BASE_URL = "http://localhost:5000";

// ================= GLOBAL STATE =================
let selectedRoom = null;
let selectedRoomId = null;
let selectedDate = null;
let selectedTime = null;

// ================= DEBUG =================
function log(message) {
    console.log(`[Booking Debug] ${message}`);
}

// ================= ROOM MAPPING =================
// Map UI names → DB IDs (VERY IMPORTANT)
const roomMap = {
    'Executive Suite': 1,
    'Innovation Lab': 2,
    'Garden View Room': 3
};

// ================= CALENDAR =================
function generateCalendar() {
    const calendarDays = document.getElementById('calendar-days');
    calendarDays.innerHTML = '';

    const today = new Date();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;

        dayElement.addEventListener('click', function () {
            document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
            this.classList.add('selected');

            selectedDate = new Date(today.getFullYear(), today.getMonth(), day);
            updateBookingButton();
        });

        calendarDays.appendChild(dayElement);
    }
}

// ================= TIME SLOTS =================
function generateTimeSlots() {
    const timeSlots = document.getElementById('time-slots');
    timeSlots.innerHTML = '';

    const times = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00'];

    times.forEach(time => {
        const slot = document.createElement('div');
        slot.className = 'time-slot';
        slot.textContent = time;

        slot.addEventListener('click', function () {
            document.querySelectorAll('.time-slot').forEach(t => t.classList.remove('selected'));
            this.classList.add('selected');
            selectedTime = time;
            updateBookingButton();
        });

        timeSlots.appendChild(slot);
    });
}

// ================= BUTTON ENABLE =================
function updateBookingButton() {
    const button = document.querySelector('#booking-form button[type="submit"]');
    if (!button) return;

    button.disabled = !(selectedRoom && selectedDate && selectedTime);
}

// ================= INIT =================
document.addEventListener('DOMContentLoaded', function () {

    generateCalendar();
    generateTimeSlots();

    // Room selection
    document.querySelectorAll('.select-room').forEach(button => {
        button.addEventListener('click', function () {
            selectedRoom = this.dataset.room;
            selectedRoomId = roomMap[selectedRoom]; // map to DB id

            document.getElementById('selected-room').textContent = selectedRoom;

            document.querySelectorAll('.select-room').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            updateBookingButton();
        });
    });

    // ================= BOOKING =================
    const form = document.getElementById('booking-form');

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        if (!selectedRoom || !selectedDate || !selectedTime) {
            alert("Please select all fields");
            return;
        }

        const user_name = "User"; // simple version (no auth)

        // Convert date → YYYY-MM-DD
        const date = selectedDate.toISOString().split('T')[0];

        // Convert time → backend format
        const start_time = selectedTime + ":00";

        // End time = +1 hour
        let hour = parseInt(selectedTime.split(":")[0]) + 1;
        const end_time = `${hour.toString().padStart(2, '0')}:00:00`;

        fetch(`${BASE_URL}/book`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                room_id: selectedRoomId,
                user_name,
                date,
                start_time,
                end_time
            })
        })
        .then(res => res.json())
        .then(data => {
            alert(data.message);

            if (data.message === "Booking successful!") {
                resetSelection();
            }
        })
        .catch(err => {
            console.error(err);
            alert("Error connecting to server");
        });
    });
});

// ================= RESET =================
function resetSelection() {
    selectedRoom = null;
    selectedRoomId = null;
    selectedDate = null;
    selectedTime = null;

    document.getElementById('selected-room').textContent = 'None';

    document.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
}