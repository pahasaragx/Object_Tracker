// --- Configuration and Data ---
let transactions = [];
const STORAGE_KEY = 'objectTrackerData';
const listContainer = document.getElementById('transactions-container');
const noItemsMessage = document.getElementById('no-items-message');
const form = document.getElementById('record-given-form');

// --- Data Persistence (Local Storage) ---

function loadData() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
        // Parse the JSON string back into a JavaScript array
        transactions = JSON.parse(data);
    }
}

function saveData() {
    // Convert the JavaScript array into a JSON string to store it
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

// --- Application Logic ---

function recordGiven(objectName, friendName) {
    // Create a simple unique ID (current timestamp is simple for this use case)
    const newId = Date.now();

    const newTransaction = {
        id: newId,
        objectName: objectName,
        friendName: friendName,
        dateGiven: new Date().toISOString().split('T')[0], // YYYY-MM-DD format
        status: "Given",
        dateReturned: null
    };
    
    transactions.push(newTransaction);
    saveData();
    renderList();
}

function recordReturned(id) {
    // Find the item by its ID
    const item = transactions.find(t => t.id === id);
    
    if (item && item.status === "Given") {
        item.status = "Returned";
        item.dateReturned = new Date().toISOString().split('T')[0];
        saveData();
        renderList(); // Re-render the list to update the status
    }
}

// --- UI Rendering ---

function renderList() {
    // Clear the current list content
    listContainer.innerHTML = '';

    if (transactions.length === 0) {
        noItemsMessage.style.display = 'block';
        return;
    }
    noItemsMessage.style.display = 'none';

    // Loop through all transactions
    transactions.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'transaction-item';

        const statusClass = item.status === 'Given' ? 'status-given' : 'status-returned';
        
        // Build the inner HTML for the transaction item
        itemDiv.innerHTML = `
            <div class="item-info">
                <p><strong>Object:</strong> ${item.objectName}</p>
                <p><strong>Friend:</strong> ${item.friendName}</p>
                <p><strong>Date Given:</strong> ${item.dateGiven}</p>
                <p><strong>Status:</strong> <span class="${statusClass}">${item.status}</span></p>
                ${item.status === 'Returned' ? `<p><strong>Date Returned:</strong> ${item.dateReturned}</p>` : ''}
            </div>
        `;

        // Add the 'Return' button only if the status is 'Given'
        if (item.status === 'Given') {
            const returnButton = document.createElement('button');
            returnButton.className = 'return-button';
            returnButton.textContent = 'Mark Returned';
            // Attach the function to handle the return action
            returnButton.onclick = () => recordReturned(item.id);
            itemDiv.appendChild(returnButton);
        }

        listContainer.appendChild(itemDiv);
    });
}

// --- Event Listeners and Initialization ---

// 1. Handle the form submission
form.addEventListener('submit', function(event) {
    event.preventDefault(); // Stop the default form submission

    const objectName = document.getElementById('object-name').value.trim();
    const friendName = document.getElementById('friend-name').value.trim();

    if (objectName && friendName) {
        recordGiven(objectName, friendName);
        // Clear the form fields after successful submission
        form.reset(); 
    } else {
        alert("Please enter both the object name and friend's name.");
    }
});


// 2. Initialize the application when the script loads
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    renderList();
});