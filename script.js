document.addEventListener("DOMContentLoaded", () => {
  const calendarEl = document.getElementById("calendar");

  const calendar = new FullCalendar.Calendar(calendarEl, {
    initialView: "dayGridMonth",
    selectable: true,

    // Fetch bookings from the server to populate calendar
    events: async (fetchInfo, successCallback, failureCallback) => {
      try {
        const res = await fetch("http://localhost:8080/bookings"); // Ensure the backend is on port 8080
        const data = await res.json();

        // Map the server response into FullCalendar event format
        const events = data.bookings.map((booking) => ({
          title: "Booked",
          start: booking.date,
          backgroundColor: "#ffcccc", // Red background for booked dates
          borderColor: "#ff6666",
          allDay: true
        }));

        successCallback(events); // Return the event data to FullCalendar
      } catch (err) {
        failureCallback(err);
        console.error("Error fetching bookings:", err);
      }
    },

    // When a date is clicked, ask for confirmation to book
    dateClick: async (info) => {
      const clickedDate = info.dateStr;
      const userConfirmed = confirm(`Do you want to book ${clickedDate}?`);

      if (userConfirmed) {
        try {
          // Check if the clicked date is already booked
          const resCheck = await fetch(`http://localhost:8080/check-booking?date=${clickedDate}`);
          const checkData = await resCheck.json();

          if (checkData.isBooked) {
            alert("This date is already booked.");
            return; // Prevent booking if already booked
          }

          // Proceed with booking the date if not already booked
          const res = await fetch("http://localhost:8080/book", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ date: clickedDate })
          });

          const data = await res.json();

          if (res.status === 201) {
            alert(data.message);
            calendar.refetchEvents();  // Refresh the calendar after booking
          } else {
            alert(data.message);
          }
        } catch (err) {
          alert("An error occurred while booking the date");
          console.error("Booking error:", err);  // Log the error to the console for debugging
        }
      }
    }
  });

  calendar.render();
});
