document.addEventListener("DOMContentLoaded", function () {
    const searchButton = document.getElementById("search-button");
    const usernameInput = document.getElementById("user-input");

    const statsContainer = document.querySelector(".statscontainer");

    const easyCircle = document.querySelector(".easy");
    const mediumCircle = document.querySelector(".medium");
    const hardCircle = document.querySelector(".hard");

    const easyLabel = document.getElementById("Easylabel");
    const mediumLabel = document.getElementById("Mediumlabel");
    const hardLabel = document.getElementById("Hardlabel");

    function validate(username) {
        if (username.trim() === "") {
            alert("Username cannot be empty");
            return false;
        }
        const regex = /^[a-zA-Z0-9_-]{4,16}$/;
        if (!regex.test(username)) {
            alert("Invalid username");
            return false;
        }
        return true;
    }

    async function fetchUserDetails(username) {
        try {
            searchButton.textContent = "Searching...";
            searchButton.disabled = true;

            const url = "https://leetcode.com/graphql/";
            const headers = new Headers();
            headers.append("content-type", "application/json");

            const body = JSON.stringify({
                query: `
                query userProgress($username: String!) {
                    allQuestionsCount {
                        difficulty
                        count
                    }
                    matchedUser(username: $username) {
                        submitStats {
                            acSubmissionNum {
                                difficulty
                                count
                            }
                        }
                    }
                }`,
                variables: { username }
            });

            const response = await fetch(`https://cors-anywhere.herokuapp.com/${url}`, {
                method: "POST",
                headers,
                body
            });

            if (!response.ok) throw new Error("Unable to fetch");

            const data = await response.json();
            console.log("Fetched Data:", data);

            displayUserData(data);
        } catch (err) {
            statsContainer.innerHTML = `<p>No data found</p>`;
        } finally {
            searchButton.textContent = "Search";
            searchButton.disabled = false;
        }
    }

    function updateProgress(solved, total, label, circle) {
        const percent = (solved / total) * 100;
        circle.style.setProperty("--progress-degree", `${percent}%`);
        label.textContent = `${solved}/${total}`;
    }

    function getCount(arr, difficulty) {
        return arr.find(item => item.difficulty === difficulty)?.count || 0;
    }

    function displayUserData(parsedData) {
        const all = parsedData.data.allQuestionsCount;
        const solved = parsedData.data.matchedUser.submitStats.acSubmissionNum;

        const totalEasy = getCount(all, "Easy");
        const totalMedium = getCount(all, "Medium");
        const totalHard = getCount(all, "Hard");

        const solvedEasy = getCount(solved, "Easy");
        const solvedMedium = getCount(solved, "Medium");
        const solvedHard = getCount(solved, "Hard");

        updateProgress(solvedEasy, totalEasy, easyLabel, easyCircle);
        updateProgress(solvedMedium, totalMedium, mediumLabel, mediumCircle);
        updateProgress(solvedHard, totalHard, hardLabel, hardCircle);
        updateStatsCards(parsedData);
    }

    function updateStatsCards(parsedData) {
    const cardContainer = document.getElementById("stats-cards");

    const total = parsedData.data.allQuestionsCount[0].count;
    const easy = parsedData.data.matchedUser.submitStats.acSubmissionNum[1].count;
    const medium = parsedData.data.matchedUser.submitStats.acSubmissionNum[2].count;
    const hard = parsedData.data.matchedUser.submitStats.acSubmissionNum[3].count;
    const solved = parsedData.data.matchedUser.submitStats.acSubmissionNum[0].count;

    cardContainer.innerHTML = `
        <div class="stats-card">
            <h3>Total Solved</h3>
            <p>${solved}</p>
        </div>

        <div class="stats-card">
            <h3>Easy Solved</h3>
            <p>${easy}</p>
        </div>

        <div class="stats-card">
            <h3>Medium Solved</h3>
            <p>${medium}</p>
        </div>

        <div class="stats-card">
            <h3>Hard Solved</h3>
            <p>${hard}</p>
        </div>
    `;
}


    searchButton.addEventListener("click", function () {
        const username = usernameInput.value;

        if (validate(username)) {
            fetchUserDetails(username);
        }
    });
});
