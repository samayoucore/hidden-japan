document.addEventListener("DOMContentLoaded", function () {
  var modalOverlay = document.getElementById("modalOverlay");
  var form = document.getElementById("consultationForm");
  var closeBtn = document.getElementById("closeModal");
  var formState = document.getElementById("formState");
  var successState = document.getElementById("successState");
  var swipeHandle = document.getElementById("swipeHandle");
  var swipeContainer = document.getElementById("swipeContainer");

  if (!modalOverlay || !form) return;

  var phoneMask;
  var modalCloseTimer;

  function initImask() {
    var phoneInput = form.querySelector('input[name="PHONE"]');
    if (!phoneInput || typeof IMask === "undefined") return;
    phoneMask = IMask(phoneInput, {
      mask: "+7 (000) 000-00-00",
    });
    phoneMask.on("accept", function () {
      validateField(phoneInput);
    });
  }

  initImask();

  var allInputs = form.querySelectorAll("input, textarea");
  for (var i = 0; i < allInputs.length; i++) {
    (function (input) {
      input.addEventListener("input", function () {
        if (input.name === "NAME") {
          var cursorPosition = input.selectionStart;
          var filteredValue = input.value.replace(/[^a-zA-Zа-яА-ЯёЁ\s-]/g, "");
          if (input.value !== filteredValue) {
            input.value = filteredValue;
            input.setSelectionRange(cursorPosition - 1, cursorPosition - 1);
          }
        }

        if (input.value.length > 255) {
          input.value = input.value.substring(0, 255);
        }

        validateField(input);
      });

      input.addEventListener("change", function () {
        validateField(input);
      });
    })(allInputs[i]);
  }

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest('[data-modal-open="consultation"]');
    if (!trigger) return;

    e.preventDefault();
    resetForm();

    var serviceInput = document.getElementById("serviceTitleInput");
    if (serviceInput) {
      serviceInput.value = trigger.getAttribute("data-service-title") || "";
    }

    openModal();
  });

  function validateField(input, forceShowError) {
    if (!input) return true;

    var name = input.name;
    var value = input.value.trim();
    var isValid = false;

    if (name === "NAME") {
      var nameRegex = /^[a-zA-Zа-яА-ЯёЁ\s-]+$/;
      var letterCount = value.replace(/[^a-zA-Zа-яА-ЯёЁ]/g, "").length;
      isValid = nameRegex.test(value) && letterCount >= 2;
    } else if (name === "PHONE" && phoneMask) {
      isValid = phoneMask.unmaskedValue.length === 10;
    } else if (name === "EMAIL") {
      isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    } else if (name === "AGREEMENT") {
      isValid = input.checked;
    } else if (!input.hasAttribute("data-required")) {
      isValid = true;
    }

    if (input.hasAttribute("data-required") || name === "AGREEMENT") {
      if (isValid) {
        input.classList.add("valid");
        input.classList.remove("invalid");
        if (name === "AGREEMENT") {
          var validGroup = input.closest(".checkbox-group");
          if (validGroup) validGroup.classList.remove("invalid");
        }
      } else {
        input.classList.remove("valid");
        if (value !== "" || input.type === "checkbox" || forceShowError) {
          input.classList.add("invalid");
          if (name === "AGREEMENT") {
            var invalidGroup = input.closest(".checkbox-group");
            if (invalidGroup) invalidGroup.classList.add("invalid");
          }
        } else {
          input.classList.remove("invalid");
        }
      }
    }

    return isValid;
  }

  function resetForm() {
    form.reset();
    if (phoneMask) phoneMask.value = "";

    for (var i = 0; i < allInputs.length; i++) {
      allInputs[i].classList.remove("valid", "invalid");
    }

    var agreeGroup = form.querySelector(".checkbox-group");
    if (agreeGroup) agreeGroup.classList.remove("invalid");

    if (swipeContainer) swipeContainer.classList.remove("is-dragging");
    if (swipeHandle) {
      swipeHandle.style.transition = "left 0.3s ease";
      swipeHandle.style.left = "6px";
    }

    if (formState) formState.style.display = "block";
    if (successState) successState.style.display = "none";
  }

  function openModal() {
    clearTimeout(modalCloseTimer);
    modalOverlay.style.display = "flex";
    void modalOverlay.offsetWidth;
    modalOverlay.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeModalFunc() {
    if (!modalOverlay.classList.contains("is-open")) return;

    modalOverlay.classList.remove("is-open");
    document.body.style.overflow = "";
    clearTimeout(modalCloseTimer);
    modalCloseTimer = setTimeout(function () {
      if (!modalOverlay.classList.contains("is-open")) {
        modalOverlay.style.display = "none";
        resetForm();
      }
    }, 430);
  }

  if (closeBtn) closeBtn.onclick = closeModalFunc;

  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modalOverlay.classList.contains("is-open")) {
      closeModalFunc();
    }
  });

  modalOverlay.onclick = function (e) {
    if (e.target === modalOverlay) closeModalFunc();
  };

  form.onsubmit = function (e) {
    e.preventDefault();

    var isFormValid = true;
    ["NAME", "PHONE", "EMAIL"].forEach(function (name) {
      var input = form.querySelector('[name="' + name + '"]');
      if (!validateField(input, true)) isFormValid = false;
    });

    var agreeInput = document.getElementById("agreement");
    if (agreeInput && !validateField(agreeInput, true)) isFormValid = false;

    if (!isFormValid) return;

    var submitBtn = form.querySelector(".submit-btn");
    var originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = "Отправляем...";

    var formData = new FormData(form);
    formData.append("action", "send_consultation_form");
    formData.append("PAGE_URL", window.location.href);

    fetch("/wp-admin/admin-ajax.php", {
      method: "POST",
      body: formData,
    })
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        if (data.status === 1 || data.success === true) {
          if (swipeHandle) {
            swipeHandle.style.transition = "none";
            swipeHandle.style.left = "6px";
          }
          if (formState) formState.style.display = "none";
          if (successState) successState.style.display = "block";

          if (typeof ym !== "undefined") ym(0, "reachGoal", "lead");
        } else {
          alert("Не удалось отправить форму. Попробуйте ещё раз.");
        }
      })
      .catch(function (error) {
        console.error("Error:", error);
        alert("Не удалось отправить форму. Попробуйте ещё раз.");
      })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      });
  };

  if (swipeHandle && swipeContainer) {
    var isDragging = false;
    var startX = 0;

    var startDrag = function (e) {
      isDragging = true;
      var clientX = e.clientX || (e.touches && e.touches[0].clientX);
      startX = clientX - swipeHandle.offsetLeft;
      swipeHandle.style.transition = "none";
      swipeContainer.classList.add("is-dragging");
    };

    var onDrag = function (e) {
      if (!isDragging) return;
      var clientX = e.clientX || (e.touches && e.touches[0].clientX);
      var x = clientX - startX;
      var max = swipeContainer.offsetWidth - swipeHandle.offsetWidth - 12;
      if (x < 6) x = 6;
      if (x >= max) {
        x = max;
        isDragging = false;
        resetForm();
        return;
      }
      swipeHandle.style.left = x + "px";
    };

    var stopDrag = function () {
      if (!isDragging) return;
      isDragging = false;
      swipeContainer.classList.remove("is-dragging");
      swipeHandle.style.transition = "left 0.3s ease";
      swipeHandle.style.left = "6px";
    };

    swipeHandle.addEventListener("mousedown", startDrag);
    swipeHandle.addEventListener("touchstart", startDrag);
    window.addEventListener("mousemove", onDrag);
    window.addEventListener("touchmove", onDrag);
    window.addEventListener("mouseup", stopDrag);
    window.addEventListener("touchend", stopDrag);
  }
});
