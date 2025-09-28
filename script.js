// Initialize EmailJS
emailjs.init(window.EMAILJS_PUBLIC_KEY);

const sosBtn = document.getElementById("sosBtn");
const status = document.getElementById("status");
const saveContactBtn = document.getElementById("saveContact");
const emailInput = document.getElementById("email");
const savedContactsDiv = document.getElementById("savedContacts");

// Save contact
saveContactBtn.addEventListener("click", () => {
  const email = emailInput.value.trim();
  if (!email) {
    status.innerText = "⚠️ Please enter a valid email.";
    status.classList.add("error");
    return;
  }

  let contacts = JSON.parse(localStorage.getItem("emergencyContacts")) || [];
  if (!contacts.includes(email)) contacts.push(email);
  localStorage.setItem("emergencyContacts", JSON.stringify(contacts));

  status.innerText = `✅ Contact saved: ${email}`;
  status.classList.remove("error");
  emailInput.value = "";
  displayContacts();
});

// Display saved contacts
function displayContacts() {
  const contacts = JSON.parse(localStorage.getItem("emergencyContacts")) || [];
  savedContactsDiv.innerHTML = contacts.length
    ? "<strong>Saved Contacts:</strong><br>" + contacts.join("<br>")
    : "No contacts saved yet.";
}
displayContacts();

// SOS functionality
sosBtn.addEventListener("click", () => {
  let contacts = JSON.parse(localStorage.getItem("emergencyContacts")) || [];
  if (contacts.length === 0) {
    status.innerText = "⚠️ Please save at least one emergency contact!";
    status.classList.add("error");
    return;
  }

  if (!navigator.geolocation) {
    status.innerText = "❌ Geolocation not supported.";
    status.classList.add("error");
    return;
  }

  status.innerText = "📍 Fetching your location...";

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      const mapLink = `https://maps.google.com/?q=${latitude},${longitude}`;

      status.innerHTML = `📍 Location fetched! <br><a href="${mapLink}" target="_blank">Open in Google Maps</a>`;
      status.classList.remove("error");

      contacts.forEach((email) => {
        const templateParams = {
          from_name: "Sandeep Mishra",
          to_email: email,
          message: `🚨 SOS! I need help. My location: ${mapLink}`,
        };

        emailjs
          .send(
            window.EMAILJS_SERVICE_ID,
            window.EMAILJS_TEMPLATE_ID,
            templateParams
          )
          .then(() => console.log(`Email sent to ${email}`))
          .catch((err) => console.error(`Failed to send to ${email}`, err));
      });

      status.innerText += "\n✅ SOS email sent to all saved contacts!";
    },
    () => {
      status.innerText = "❌ Unable to fetch location. Allow location access.";
      status.classList.add("error");
    }
  );
});
