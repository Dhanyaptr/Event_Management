// Function to handle showing feedback modal
const giveFeedback = (companyName) => {
    const feedbackModal = document.getElementById(`feedbackModal-${companyName}`);
    const feedbackOverlay = document.getElementById(`feedbackOverlay-${companyName}`);
    feedbackModal.style.display = 'block';
    feedbackOverlay.style.display = 'block';
};

// Function to close feedback modal
const closeFeedbackModal = (companyName) => {
    const feedbackModal = document.getElementById(`feedbackModal-${companyName}`);
    const feedbackOverlay = document.getElementById(`feedbackOverlay-${companyName}`);
    feedbackModal.style.display = 'none';
    feedbackOverlay.style.display = 'none';
};

// Function to handle posting feedback
const postFeedback = (companyName) => {
    const feedbackText = document.getElementById(`feedbackText-${companyName}`).value.trim();

    if (feedbackText === '') {
        alert('Please write some feedback before posting.');
        return;
    }

    // Get the feedback display section
    const feedbackDisplay = document.getElementById(`feedbackDisplay-${companyName}`);

    // Create a new feedback item with delete button
    const feedbackItem = document.createElement('p');
    feedbackItem.innerHTML = `
        ${feedbackText}
        <button class="delete-button" onclick="deleteFeedback(this)">Delete</button>
    `;

    // Append the feedback item inside the feedback modal
    feedbackDisplay.appendChild(feedbackItem);

    // Clear the textarea after posting
    document.getElementById(`feedbackText-${companyName}`).value = '';
};

// Function to delete feedback post
const deleteFeedback = (button) => {
    // Remove the feedback item
    button.parentElement.remove();
};
