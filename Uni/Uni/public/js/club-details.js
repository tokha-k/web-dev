
// Get the club name from the URL.
// Example: club-details.html?club=Music%20Club
const urlParameters = new URLSearchParams(window.location.search);
const selectedClubName = urlParameters.get('club');

// Find the selected club in our temporary club data.
const selectedClub = window.clubData.find(
    (club) => club.name === selectedClubName
);

// Get the HTML elements we need to update.
const clubName = document.getElementById('clubName');
const clubCategory = document.getElementById('clubCategory');
const clubDescription = document.getElementById('clubDescription');
const clubActivities = document.getElementById('clubActivities');

const leaderName = document.getElementById('leaderName');
const leaderPhoto = document.getElementById('leaderPhoto');
const leaderPhotoPlaceholder = document.getElementById('leaderPhotoPlaceholder');

const joinClubButton = document.getElementById('joinClubButton');
const joinMessage = document.getElementById('joinMessage');

const clubNotFound = document.getElementById('clubNotFound');

// Check whether the selected club exists.
if (!selectedClub) {

    clubNotFound.hidden = false;

    document.querySelectorAll(
        '.club-heading, .club-overview, .club-media'
    ).forEach((section) => {
        section.hidden = true;
    });

} else {

    // Display the club's basic information.
    clubName.textContent = selectedClub.name;
    clubCategory.textContent = selectedClub.category;
    clubDescription.textContent = selectedClub.description;


    // Display the club leader's information.
    if (selectedClub.leaderName) {

        leaderName.textContent = selectedClub.leaderName;

    } else {

        leaderName.textContent = 'Leader information coming soon.';

    }


    // Display the leader's photo if one is available.
    if (selectedClub.leaderPhoto) {

        leaderPhoto.src = selectedClub.leaderPhoto;
        leaderPhoto.hidden = false;
        leaderPhotoPlaceholder.hidden = true;

    }


    // Display the club's activities.
    clubActivities.innerHTML = '';

    if (selectedClub.activities && selectedClub.activities.length > 0) {

        selectedClub.activities.forEach((activity) => {

            const activityItem = document.createElement('li');

            activityItem.textContent = activity;

            clubActivities.appendChild(activityItem);

        });

    } else {

        clubActivities.textContent = 'Activities coming soon.';

    }

}


// Handle the Join Club button.
joinClubButton.addEventListener('click', () => {

    joinMessage.textContent =
        'Club applications will be available soon.';

});
