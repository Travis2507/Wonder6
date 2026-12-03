
// ==============================
// LOGIN AND SIGN UP
// ==============================

const formTitle = document.getElementById("formTitle");

const switchText = document.getElementById("switchText");
const switchBtn = document.getElementById("switchBtn");

const confirmBox = document.getElementById("confirmBox");
const confirmPassword = document.getElementById("confirmPassword");

const loginOptions = document.getElementById("loginOptions");
const submitBtn = document.getElementById("submitBtn");

const authForm = document.getElementById("authForm");

let isLogin = true;


// SWITCH BETWEEN LOGIN AND SIGN UP

switchBtn.addEventListener("click", function () {

    isLogin = !isLogin;

    if (isLogin) {

        // LOGIN MODE

        formTitle.textContent = "LOG IN";

        switchText.textContent =
            "Don't have an account?";

        switchBtn.textContent = "SIGN UP";

        confirmBox.classList.add("d-none");

        confirmPassword.required = false;

        loginOptions.classList.remove("d-none");

        submitBtn.classList.add("d-none");

    }

    else {

        // SIGN UP MODE

        formTitle.textContent = "SIGN UP";

        switchText.textContent =
            "Already have an account?";

        switchBtn.textContent = "LOG IN";

        confirmBox.classList.remove("d-none");

        confirmPassword.required = true;

        loginOptions.classList.add("d-none");

        submitBtn.classList.remove("d-none");

        submitBtn.textContent = "CREATE ACCOUNT";

    }

});


// ==============================
// FORM SUBMISSION
// ==============================

authForm.addEventListener("submit", function (event) {

    event.preventDefault();

    if (!isLogin) {

        const password =
            document.getElementById("password").value;

        const confirm =
            confirmPassword.value;

        if (password !== confirm) {

            alert("Passwords do not match!");

            return;

        }

        alert("Sign up form completed!");

    }

    else {

        alert("Login form submitted!");

    }

});


// ==============================
// WEEKLY TRENDING MOVIE
// ==============================

// Get your API key from:
// https://www.themoviedb.org/

const API_KEY = "YOUR_TMDB_API_KEY";


async function updateMoviePoster() {

    const poster =
        document.getElementById("moviePoster");

    const title =
        document.getElementById("movieTitle");

    const rating =
        document.getElementById("movieRating");


    try {

        // FETCH WEEKLY TRENDING MOVIES

        const response = await fetch(
            `https://api.themoviedb.org/3/trending/movie/week?api_key=${API_KEY}`
        );


        if (!response.ok) {

            throw new Error("Unable to load movies");

        }


        const data = await response.json();


        // GET THE FIRST TRENDING MOVIE

        const movie = data.results[0];


        if (!movie) {

            throw new Error("No movies found");

        }


        // UPDATE MOVIE TITLE

        title.textContent = movie.title;


        // UPDATE MOVIE POPULARITY

        rating.textContent =
            "POPULARITY: " + movie.popularity.toFixed(1);


        // UPDATE MOVIE POSTER

        if (movie.poster_path) {

            poster.src =
                "https://image.tmdb.org/t/p/w500" +
                movie.poster_path;

        }

        poster.alt = movie.title + " movie poster";

    }

    catch (error) {

        console.error(error);

        title.textContent = "MOVIE UNAVAILABLE";

        rating.textContent = "CHECK API CONNECTION";

    }

}


// LOAD MOVIE WHEN PAGE OPENS

updateMoviePoster();
