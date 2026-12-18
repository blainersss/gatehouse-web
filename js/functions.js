// Gatehouse website: navigation menu, footer year and the door demo on the home page

function main(){

    // ---------- Mobile menu ----------
    var navToggle = document.querySelector(".nav-toggle");
    var siteNav = document.getElementById("site-nav");

    if (navToggle && siteNav){
        navToggle.addEventListener("click", function(){
            var isOpen = siteNav.classList.toggle("is-open");
            navToggle.setAttribute("aria-expanded", String(isOpen));

            if (isOpen){
                navToggle.textContent = "Close";
            } else {
                navToggle.textContent = "Menu";
            }
        });
    }

    // ---------- Footer year ----------
    // Only runs if the footer has <span id="year">
    var year = document.getElementById("year");
    if (year){
        year.textContent = String(new Date().getFullYear());
    }

    // ---------- Door demo ----------
    // Only the home page has the demo, so stop here on other pages
    var door = document.getElementById("door-demo");
    if (!door) return;

    var LIFETIME = 30; // seconds, as in the real system
    var SIZE = 25; // QR modules per side
    var RING_LENGTH = 2 * Math.PI * 78; // 78 is the circle's radius in the HTML

    var phone = door.querySelector(".phone");
    var qrSvg = door.querySelector("svg.qr");
    var ringRemaining = door.querySelector(".ring-remaining");
    var countdown = door.querySelector(".countdown");
    var doorAlert = door.querySelector(".door-alert");
    var scanButton = door.querySelector("[data-action='scan']");
    var newButton = door.querySelector("[data-action='new']");

    var secondsLeft = LIFETIME;
    var used = false;
    var timer = null;

    ringRemaining.style.strokeDasharray = String(RING_LENGTH);

    // Draws a QR code-like pattern. Decorative only, NOT a working QR code
    function drawQR(){
        var cells = [];

        function finder(x, y){
            cells.push('<rect x="' + x + '" y="' + y + '" width="7" height="7" fill="#22313A"/>');
            cells.push('<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="5" height="5" fill="#F8FAF9"/>');
            cells.push('<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3" fill="#22313A"/>');
        }

        function inFinder(x, y){
            var near = function(a){return a < 8;};
            var far = function(a){return a > SIZE - 9;};
            return (near(x) && near(y)) || (far(x) && near(y)) || (near(x) && far(y));
        }

        for (var y = 0; y < SIZE; y++){
            for (var x = 0; x < SIZE; x++){
                if (!inFinder(x, y) && Math.random() < 0.5){
                    cells.push('<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="#22313A"/>');
                }
            }
        }

        finder(0, 0);
        finder(SIZE - 7, 0);
        finder(0, SIZE - 7);
        qrSvg.innerHTML = cells.join("");
    }

    // Changes the door message and the colour of its dot ("granted", "denied" or "")
    function setAlert(state, text){
        doorAlert.classList.remove("granted", "denied");
        if (state){
            doorAlert.classList.add(state);
        }
        doorAlert.textContent = text;
    }

    // Updates the ring, the countdown text and fades the QR once it can't be used
    function render(){
        var fraction = Math.max(0, secondsLeft) / LIFETIME;
        ringRemaining.style.strokeDashoffset = String(RING_LENGTH * (1 - fraction));

        phone.classList.toggle("is-used", used);
        phone.classList.toggle("is-expired", !used && secondsLeft <= 0);

        if (used){
            countdown.textContent = "Code used";
        } else if (secondsLeft <= 0){
            countdown.textContent = "Code expired";
        } else {
            countdown.textContent = "Expires in " + secondsLeft + "s";
        }
    }

    function tick(){
        secondsLeft--;

        if (secondsLeft <= 0){
            secondsLeft = 0;
            clearInterval(timer);
            timer = null;
        }

        render();
    }

    function newCode(){
        clearInterval(timer);
        secondsLeft = LIFETIME;
        used = false;

        drawQR();
        setAlert("", "Door locked. Waiting for a code.");
        render();

        timer = setInterval(tick, 1000);
    }

    function scan(){
        if (used){
            setAlert("denied", "Access denied: this code was already used.");
            return;
        }

        if (secondsLeft <= 0){
            setAlert("denied", "Access denied: this code has expired.");
            return;
        }

        used = true;
        clearInterval(timer);
        timer = null;
        setAlert("granted", "Access granted. Door unlocked.");
        render();
    }

    scanButton.addEventListener("click", scan);
    newButton.addEventListener("click", newCode);

    // Pause the countdown while the tab is hidden, so it doesn't run out unseen
    document.addEventListener("visibilitychange", function(){
        if (document.hidden){
            clearInterval(timer);
            timer = null;
        } else if (!used && secondsLeft > 0 && !timer){
            timer = setInterval(tick, 1000);
        }
    });

    newCode();
}

main();
