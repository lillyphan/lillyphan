(function () {
  "use strict";

  // ---------------------------------------------------------------
  // 1. Paste your Google Apps Script web app URL here (see SETUP.md).
  // ---------------------------------------------------------------
  const SHEET_URL = "https://script.google.com/macros/s/AKfycbwQgj7iKHZ1VYfp30AW2SQZBVMshdQqc631EIJXtHKdaGwng8tQJfEWxI1s8Z4sPWlB/exec";

  // ---------------------------------------------------------------
  // 2. Multiple choice.
  //    answers: index(es) of the right choice, counting from 0.
  //    If there's more than one answer, guests get checkboxes and
  //    must pick that many; points are split evenly between them.
  //    A choice can be "text" or { text: "...", image: "path.png" }.
  // ---------------------------------------------------------------
  const MCQ = [
    {
      question: "Which classes did Lilly TA for this semester?",
      choices: ["Physics 200", "Programming Languages", "Algorithms", "Discrete Mathematics"],
      answers: [0, 2],
      points: 1,
    },
    {
      question: "How many siblings does Lilly have?",
      choices: ["1", "0", "2", "3"],
      answers: [2],
      points: 1,
    },
    {
      question: "What rank did Lilly peak at in Valorant?",
      choices: ["Bronze 3", "Platinum 1", "Gold 1", "Silver 3"],
      answers: [2],
      points: 1,
    },
    {
      question: "At what age did Lilly stop having a bowl cut?",
      choices: ["4", "9", "11", "Ongoing"],
      answers: [1],
      points: 1,
    },
    {
      question: "Where did Lilly attend middle school?",
      choices: ["Bear Creek", "Kent Denver", "Colorado Academy", "D'Evelyn"],
      answers: [1],
      points: 1,
    },
    {
      question: "Which Stardew bachelor/bachelorette has Lilly married every single time?",
      choices: [
        { text: "Alex", image: "assets/images/stardew/alex.png" },
        { text: "Abigail", image: "assets/images/stardew/abigail.png" },
        { text: "Sam", image: "assets/images/stardew/sam.png" },
        { text: "Sebastian", image: "assets/images/stardew/sebastian.png" },
      ],
      answers: [3],
      points: 1,
    },
    {
      question: "Lilly's favorite food?",
      choices: ["Quesabirria", "Salmon nigiri", "Bánh xèo", "Malatang"],
      answers: [2],
      points: 1,
    },
    {
      question: "What is Lilly doing research in?",
      choices: [
        "Human-Robot Interaction",
        "Computational Social Science",
        "Reasoning and Long-Context Modeling",
        "Computational Biology",
      ],
      answers: [1],
      points: 1,
    },
    {
      question: "Lilly's dere archetype?",
      choices: ["Kuudere", "Tsundere", "Yandere", "Deredere"],
      answers: [0],
      points: 1,
    },
    {
      question: "What is Lilly's spirit animal?",
      choices: ["Cow", "Tuna", "Hammerhead shark", "Peregrine falcon"],
      answers: [1],
      points: 1,
    },
    {
      question: "Lilly's Roblox username?",
      choices: ["kkgirl", "bhdjmsl", "snowbaz2013", "sdfndkl"],
      answers: [3],
      points: 1,
    },
  ];

  // ---------------------------------------------------------------
  // 3. Short answer. Auto-graded by looking for accepted words.
  //    parts: each part is a list of accepted spellings; a guest
  //    earns that part if their answer contains ANY of them.
  //    Points are split evenly between the parts.
  //    answerText: what guests see as the answer after submitting.
  // ---------------------------------------------------------------
  const SHORT_ANSWER = [
    {
      question: "What four languages can Lilly speak?",
      answerText: "English, Spanish, Mandarin, Vietnamese",
      points: 1,
      parts: [
        ["english"],
        ["spanish", "espanol"],
        ["mandarin", "chinese"],
        ["vietnamese", "viet", "tieng viet"],
      ],
    },
    {
      question: "What are Lilly's major and minor?",
      answerText: "Computer science, biomedical engineering",
      points: 1,
      parts: [
        ["computer science", "cs", "compsci", "comp sci", "csci"],
        ["biomedical", "biomed", "bme"],
      ],
    },
    {
      question: "Write Lilly's birthday (MM/DD/YYYY).",
      answerText: "12/14/2005",
      points: 1,
      parts: [["12 14 2005", "12 14 05", "dec 14 2005", "december 14 2005", "14 dec 2005", "14 december 2005"]],
    },
    {
      question: "What is Lilly's favorite band?",
      answerText: "Arctic Monkeys",
      points: 1,
      parts: [["arctic monkeys", "arctic monkey", "artic monkeys", "arctic"]],
    },
    {
      question: "Name the two major scholarships Lilly has been awarded.",
      answerText: "Boettcher and Challenge",
      points: 1,
      parts: [
        ["boettcher", "boetcher", "bottcher", "botcher"],
        ["challenge"],
      ],
    },
    {
      question: "How did Lilly hurt her knee recently?",
      answerText: "Skiing",
      points: 1,
      parts: [["ski", "skiing", "skied", "skis", "sking"]],
    },
    {
      question: "Lilly's favorite alcoholic beverage?",
      answerText: "Soju",
      points: 1,
      parts: [["soju"]],
    },
  ];

  // ---------------------------------------------------------------
  // Everything below builds the page, grades it, and submits it.
  // ---------------------------------------------------------------
  const form = document.getElementById("quiz-form");
  const nameInput = document.getElementById("taker-name");
  const nameError = document.getElementById("name-error");
  const formError = document.getElementById("form-error");
  const submitBtn = document.getElementById("submit-btn");

  function choiceText(choice) {
    return typeof choice === "string" ? choice : choice.text;
  }

  function pointsLabel(q) {
    const parts = q.answers ? q.answers.length : q.parts.length;
    if (parts > 1 && q.points / parts === 0.5) return "(0.5 each)";
    return "(" + q.points + (q.points === 1 ? " pt)" : " pts)");
  }

  function totalPoints() {
    let total = 0;
    MCQ.forEach(function (q) { total += q.points; });
    SHORT_ANSWER.forEach(function (q) { total += q.points; });
    return total;
  }

  // Rounds to 2 decimals and drops trailing zeros: 3.50 -> "3.5"
  function fmt(n) {
    return String(Math.round(n * 100) / 100);
  }

  function buildMcq() {
    const list = document.getElementById("mcq-list");

    MCQ.forEach(function (q, qIndex) {
      const isMulti = q.answers.length > 1;

      const fieldset = document.createElement("fieldset");
      fieldset.className = "mcq";
      fieldset.id = "mcq-" + qIndex;

      const legend = document.createElement("legend");
      legend.textContent = (qIndex + 1) + ". " + q.question + " ";
      const pts = document.createElement("span");
      pts.className = "pts";
      pts.textContent = (isMulti ? "Pick " + q.answers.length + " " : "") + pointsLabel(q);
      legend.appendChild(pts);
      fieldset.appendChild(legend);

      q.choices.forEach(function (choice, cIndex) {
        const label = document.createElement("label");
        label.className = "choice";

        const input = document.createElement("input");
        input.type = isMulti ? "checkbox" : "radio";
        input.name = "mcq-" + qIndex;
        input.value = cIndex;
        label.appendChild(input);

        if (typeof choice !== "string" && choice.image) {
          const img = document.createElement("img");
          img.className = "choice-img";
          img.src = choice.image;
          img.alt = "";
          img.onerror = function () { img.remove(); }; // no image yet? just show the name
          label.appendChild(img);
        }

        const text = document.createElement("span");
        text.textContent = choiceText(choice);
        label.appendChild(text);

        fieldset.appendChild(label);
      });

      // Don't let people check more boxes than there are answers.
      if (isMulti) {
        fieldset.addEventListener("change", function () {
          const boxes = fieldset.querySelectorAll("input");
          const checkedCount = fieldset.querySelectorAll("input:checked").length;
          boxes.forEach(function (box) {
            box.disabled = !box.checked && checkedCount >= q.answers.length;
          });
        });
      }

      list.appendChild(fieldset);
    });
  }

  function buildShortAnswer() {
    const list = document.getElementById("free-list");

    SHORT_ANSWER.forEach(function (q, i) {
      const wrap = document.createElement("div");
      wrap.className = "short";

      const label = document.createElement("label");
      label.className = "field-label";
      label.htmlFor = "short-" + i;
      label.textContent = (i + 1) + ". " + q.question + " ";
      const pts = document.createElement("span");
      pts.className = "pts";
      pts.textContent = pointsLabel(q);
      label.appendChild(pts);

      const box = document.createElement("input");
      box.type = "text";
      box.id = "short-" + i;
      box.maxLength = 300;
      box.autocomplete = "off";

      const feedback = document.createElement("p");
      feedback.className = "short-feedback";
      feedback.id = "short-feedback-" + i;
      feedback.hidden = true;

      wrap.appendChild(label);
      wrap.appendChild(box);
      wrap.appendChild(feedback);
      list.appendChild(wrap);
    });
  }

  // Array of chosen indexes for a question (empty if unanswered).
  function getChoices(qIndex) {
    const checked = form.querySelectorAll('input[name="mcq-' + qIndex + '"]:checked');
    return Array.from(checked).map(function (input) { return Number(input.value); });
  }

  // "Español, C.S.!" -> "espanol c s"
  function normalize(text) {
    return text
      .toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "") // strip accents
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  // Whole-word match, so "cs" doesn't match inside "physics".
  function containsWord(answer, accepted) {
    return (" " + normalize(answer) + " ").includes(" " + normalize(accepted) + " ");
  }

  function gradeMcq(q, qIndex) {
    const pointsEach = q.points / q.answers.length;
    let earned = 0;
    getChoices(qIndex).forEach(function (picked) {
      if (q.answers.includes(picked)) earned += pointsEach;
    });
    return earned;
  }

  function gradeShortAnswer(q, i) {
    const answer = document.getElementById("short-" + i).value;
    const pointsEach = q.points / q.parts.length;
    let earned = 0;
    q.parts.forEach(function (acceptedList) {
      const hit = acceptedList.some(function (accepted) { return containsWord(answer, accepted); });
      if (hit) earned += pointsEach;
    });
    return earned;
  }

  function validate() {
    let firstProblem = null;

    nameError.hidden = nameInput.value.trim() !== "";
    if (!nameError.hidden) firstProblem = nameInput;

    MCQ.forEach(function (q, qIndex) {
      const fieldset = document.getElementById("mcq-" + qIndex);
      const missing = getChoices(qIndex).length < q.answers.length;
      fieldset.classList.toggle("missing", missing);
      if (missing && !firstProblem) firstProblem = fieldset;
    });

    if (firstProblem) {
      firstProblem.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    return true;
  }

  // One flat object = one row in the sheet. Keys become column headers.
  function buildRow(score, shortScores) {
    const row = {
      Name: nameInput.value.trim(),
      Score: fmt(score) + " / " + totalPoints(),
    };

    MCQ.forEach(function (q, qIndex) {
      row["MC" + (qIndex + 1) + ": " + q.question] = getChoices(qIndex)
        .map(function (c) { return choiceText(q.choices[c]); })
        .join(", ");
    });

    SHORT_ANSWER.forEach(function (q, i) {
      row["SA" + (i + 1) + ": " + q.question] = document.getElementById("short-" + i).value.trim();
    });

    // Handy for fixing auto-grading by hand, e.g. a creative misspelling.
    row["Short answer points (SA1–SA" + SHORT_ANSWER.length + ")"] = shortScores.map(fmt).join(", ");

    return row;
  }

  function showResults(score, shortScores) {
    MCQ.forEach(function (q, qIndex) {
      const labels = document.querySelectorAll("#mcq-" + qIndex + " .choice");
      q.answers.forEach(function (a) { labels[a].classList.add("correct"); });
      getChoices(qIndex).forEach(function (picked) {
        if (!q.answers.includes(picked)) labels[picked].classList.add("wrong");
      });
    });

    SHORT_ANSWER.forEach(function (q, i) {
      const feedback = document.getElementById("short-feedback-" + i);
      const earned = shortScores[i];
      feedback.textContent = "Answer: " + q.answerText + "  (+" + fmt(earned) + " of " + q.points + ")";
      feedback.className = "short-feedback " + (earned === q.points ? "full" : earned > 0 ? "partial" : "none");
      feedback.hidden = false;
    });

    form.querySelectorAll("input, textarea").forEach(function (el) { el.disabled = true; });
    form.classList.add("submitted");
    submitBtn.hidden = true;

    const total = totalPoints();
    const ratio = score / total;
    let message;
    if (ratio === 1) message = "Perfect score. Are you secretly me?";
    else if (ratio >= 0.8) message = "You really know me. I'm flattered.";
    else if (ratio >= 0.5) message = "Not bad! We should hang out more.";
    else message = "Okay, we need to talk. Come find me.";

    document.getElementById("result-name").textContent = nameInput.value.trim();
    document.getElementById("score").textContent = fmt(score) + " / " + total;
    document.getElementById("score-message").textContent = message;

    const results = document.getElementById("results");
    results.hidden = false;
    results.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function sendToSheet(row) {
    // text/plain keeps this a "simple" request, so the browser
    // doesn't need a CORS preflight that Apps Script can't answer.
    const response = await fetch(SHEET_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(row),
    });
    const result = await response.json();
    if (!result.ok) throw new Error(result.error || "Unknown error");
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    formError.hidden = true;

    if (!validate()) return;

    let score = 0;
    MCQ.forEach(function (q, qIndex) { score += gradeMcq(q, qIndex); });
    const shortScores = SHORT_ANSWER.map(gradeShortAnswer);
    shortScores.forEach(function (s) { score += s; });

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting…";

    try {
      await sendToSheet(buildRow(score, shortScores));
      showResults(score, shortScores);
    } catch (err) {
      console.error(err);
      formError.textContent = "Hmm, that didn't go through. Check your connection and try again!";
      formError.hidden = false;
      submitBtn.disabled = false;
      submitBtn.textContent = "Submit my answers";
    }
  });

  // Clear the red outline as soon as someone answers a question.
  form.addEventListener("change", function (event) {
    const fieldset = event.target.closest(".mcq");
    if (fieldset) fieldset.classList.remove("missing");
  });
  nameInput.addEventListener("input", function () {
    if (nameInput.value.trim() !== "") nameError.hidden = true;
  });

  buildMcq();
  buildShortAnswer();
})();
