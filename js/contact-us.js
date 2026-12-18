// Only un-comment for live website
// var FORM_ENDPOINT = "";
// var CONTACT_EMAIL = "gatehouse.team@example.com";

function contactForm(){

    var form = document.getElementById("contact-form");
    if (!form) return;

    var formStatus = document.getElementById("form-status");
    var submitButton = form.querySelector("button[type='submit']");

    // The fields we check, in the order they appear on the page
    var FIELDS = ["name", "email", "topic", "message", "consent"];

    // Simple email check: something@something.something
    var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Returns the error message for a field, or "" if it's fine
    function getError(field){
        var input = form.elements[field];
        var value = input.value.trim();

        if (field === "name"){
            if (value === "") return "Please enter your name.";
        }

        if (field === "email"){
            if (value === "") return "Please enter your email address so we can reply.";
            if (!EMAIL_PATTERN.test(value)) return "Please enter an email address like name@example.com.";
        }

        if (field === "topic"){
            if (value === "") return "Please choose what your enquiry is about.";
        }

        if (field === "message"){
            if (value === "") return "Please write your message.";
            if (value.length < 10) return "Please add a little more detail so we can help.";
            if (value.length > 2000) return "Please keep your message under 2000 characters.";
        }

        if (field === "consent"){
            if (!input.checked) return "Please tick this box so we can use your details to reply.";
        }

        return "";
    }

    // Shows or clears the error under one field, and returns the message
    function validateField(field){
        var input = form.elements[field];
        var error = document.getElementById(field + "-error");
        var message = getError(field);

        if (message){
            input.setAttribute("aria-invalid", "true");
        } else {
            input.removeAttribute("aria-invalid");
        }

        if (error){
            error.textContent = message;
        }

        return message;
    }

    // Shows a message under the Send button ("ok" is green, "bad" is red)
    function setStatus(state, text){
        formStatus.className = "form-status " + state;
        formStatus.textContent = text;
    }

    // Opens the visitor's email app instead when FORM_ENDPOINT is blank
    // function openEmailApp(data){
    //     var subject = "Gatehouse enquiry: " + data.topic;
    //     var body = data.message + "\n\n- " + data.name;

    //     if (data.organisation){
    //         body = body + ", " + data.organisation;
    //     }
    //     body = body + "\n" + data.email;

    //     window.location.href = "mailto:" + CONTACT_EMAIL +
    //         "?subject=" + encodeURIComponent(subject) +
    //         "&body=" + encodeURIComponent(body);
    // }

    // Re-check a field while the visitor is fixing it.
    // Text boxes use "input" (every key press). The dropdown and checkbox use "change".
    for (var i = 0; i < FIELDS.length; i++){
        var input = form.elements[FIELDS[i]];
        var eventName = "input";

        if (input.type === "checkbox" || input.tagName === "SELECT"){
            eventName = "change";
        }

        input.addEventListener(eventName, function(){
            if (this.getAttribute("aria-invalid") === "true"){
                validateField(this.name);
            }
        });
    }

    form.addEventListener("submit", function(event){
        event.preventDefault();
        formStatus.textContent = "";

        // Check every field and remember the first one with a problem
        var firstProblem = null;
        for (var i = 0; i < FIELDS.length; i++){
            if (validateField(FIELDS[i]) && !firstProblem){
                firstProblem = FIELDS[i];
            }
        }

        if (firstProblem){
            setStatus("bad", "Some fields need fixing. Check the messages in red.");
            form.elements[firstProblem].focus();
            return;
        }

        // Prototype only: nothing is collected or sent
        form.reset();
        setStatus("ok", "Thanks! This is a prototype, so your enquiry was not actually sent.");

        // Only un-comment for live website
        // var data = {
        //     name: form.elements.name.value.trim(),
        //     email: form.elements.email.value.trim(),
        //     organisation: form.elements.organisation.value.trim(),
        //     topic: form.elements.topic.value,
        //     message: form.elements.message.value.trim()
        // };

        // if (FORM_ENDPOINT === ""){
        //     openEmailApp(data);
        //     setStatus("ok", "Your email app should open with your message ready. Press send there to reach us.");
        //     return;
        // }

        // submitButton.disabled = true;
        // submitButton.textContent = "Sending...";

        // fetch(FORM_ENDPOINT, {
        //     method: "POST",
        //     headers: {"Content-Type": "application/json", "Accept": "application/json"},
        //     body: JSON.stringify(data)
        // })
        // .then(function(response){
        //     if (!response.ok){
        //         throw new Error("HTTP " + response.status);
        //     }
        //     form.reset();
        //     setStatus("ok", "Thanks, " + data.name + ". Your enquiry was sent, and we will reply by email.");
        // })
        // .catch(function(){
        //     setStatus("bad", "Your enquiry could not be sent. Check your connection and try again, or email us at " + CONTACT_EMAIL + ".");
        // })
        // .finally(function(){
        //     submitButton.disabled = false;
        //     submitButton.textContent = "Send enquiry";
        // });
    });
}

contactForm();
