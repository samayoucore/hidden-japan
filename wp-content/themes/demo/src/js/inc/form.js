document.addEventListener("DOMContentLoaded", function () {
  var form = document.getElementById("staticConsultationForm");
  if (!form) return;

  var fileInput = document.getElementById("staticFileInput");
  var fileListContainer = document.getElementById("staticFileList");
  var formState = document.getElementById("staticFormState");
  var successState = document.getElementById("staticSuccessState");
  var swipeHandle = document.getElementById("staticSwipeHandle");
  var swipeContainer = document.getElementById("staticSwipeContainer");

  var attachedFiles = [];
  var phoneMask;

  var iconFile =
    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M13.1658 1.8417C12.8241 1.50003 12.2324 1.73337 12.2324 2.20837V5.1167C12.2324 6.33337 13.2658 7.3417 14.5241 7.3417C15.3158 7.35004 16.4158 7.35003 17.3574 7.35003C17.8324 7.35003 18.0824 6.7917 17.7491 6.45837C16.5491 5.25003 14.3991 3.07503 13.1658 1.8417Z" fill="#F9BD66"/><path d="M17.084 8.49163H14.6757C12.7007 8.49163 11.0923 6.88329 11.0923 4.90829V2.49996C11.0923 2.04163 10.7173 1.66663 10.259 1.66663H6.72565C4.15898 1.66663 2.08398 3.33329 2.08398 6.30829V13.6916C2.08398 16.6666 4.15898 18.3333 6.72565 18.3333H13.2757C15.8423 18.3333 17.9173 16.6666 17.9173 13.6916V9.32496C17.9173 8.86663 17.5423 8.49163 17.084 8.49163ZM9.58398 14.7916H6.25065C5.90898 14.7916 5.62565 14.5083 5.62565 14.1666C5.62565 13.825 5.90898 13.5416 6.25065 13.5416H9.58398C9.92565 13.5416 10.209 13.825 10.209 14.1666C10.209 14.5083 9.92565 14.7916 9.58398 14.7916ZM11.2507 11.4583H6.25065C5.90898 11.4583 5.62565 11.175 5.62565 10.8333C5.62565 10.4916 5.90898 10.2083 6.25065 10.2083H11.2507C11.5923 10.2083 11.8757 10.4916 11.8757 10.8333C11.8757 11.175 11.5923 11.4583 11.2507 11.4583Z" fill="#F9BD66"/></svg>';
  var iconTrash =
    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M17.5574 4.35829C16.2157 4.22496 14.8741 4.12496 13.5241 4.04996V4.04163L13.3407 2.95829C13.2157 2.19163 13.0324 1.04163 11.0824 1.04163H8.89907C6.95741 1.04163 6.77407 2.14163 6.64074 2.94996L6.46574 4.01663C5.69074 4.06663 4.91574 4.11663 4.14074 4.19163L2.44074 4.35829C2.09074 4.39163 1.84074 4.69996 1.87407 5.04163C1.90741 5.38329 2.20741 5.63329 2.55741 5.59996L4.25741 5.43329C8.62407 4.99996 13.0241 5.16663 17.4407 5.60829C17.4657 5.60829 17.4824 5.60829 17.5074 5.60829C17.8241 5.60829 18.0991 5.36663 18.1324 5.04163C18.1574 4.69996 17.9074 4.39163 17.5574 4.35829Z" fill="#D5D7DF"/><path d="M16.0245 6.78337C15.8245 6.57504 15.5495 6.45837 15.2661 6.45837H4.7328C4.44947 6.45837 4.16613 6.57504 3.97447 6.78337C3.7828 6.99171 3.67447 7.27504 3.69113 7.56671L4.2078 16.1167C4.29947 17.3834 4.41613 18.9667 7.32447 18.9667H12.6745C15.5828 18.9667 15.6995 17.3917 15.7911 16.1167L16.3078 7.57504C16.3245 7.27504 16.2161 6.99171 16.0245 6.78337ZM11.3828 14.7917H8.6078C8.26613 14.7917 7.9828 14.5084 7.9828 14.1667C7.9828 13.825 8.26613 13.5417 8.6078 13.5417H11.3828C11.7245 13.5417 12.0078 13.825 12.0078 14.1667C12.0078 14.5084 11.7245 14.7917 11.3828 14.7917ZM12.0828 11.4584H7.91613C7.57447 11.4584 7.29113 11.175 7.29113 10.8334C7.29113 10.4917 7.57447 10.2084 7.91613 10.2084H12.0828C12.4245 10.2084 12.7078 10.4917 12.7078 10.8334C12.7078 11.175 12.4245 11.4584 12.0828 11.4584Z" fill="#D5D7DF"/></svg>';

  if (typeof IMask !== "undefined") {
    var phoneInput = form.querySelector('input[name="PHONE"]');
    phoneMask = IMask(phoneInput, { mask: "+7 (000) 000-00-00" });
  }

  function renderFiles() {
    fileListContainer.innerHTML = "";
    attachedFiles.forEach(function (file, index) {
      var div = document.createElement("div");
      div.className = "file-item";
      div.innerHTML =
        '<div class="file-info">' +
        iconFile +
        '<span class="file-name">' +
        file.name +
        "</span></div>" +
        '<button type="button" class="remove-file" data-index="' +
        index +
        '">' +
        iconTrash +
        "</button>";
      fileListContainer.appendChild(div);
    });
  }

  fileInput.addEventListener("change", function (e) {
    var files = Array.prototype.slice.call(e.target.files);
    files.forEach(function (f) {
      attachedFiles.push(f);
    });
    renderFiles();
    fileInput.value = "";
  });

  fileListContainer.addEventListener("click", function (e) {
    var btn = e.target.closest(".remove-file");
    if (btn) {
      attachedFiles.splice(parseInt(btn.dataset.index), 1);
      renderFiles();
    }
  });

  function validateField(input, forceError) {
    var val = input.value.trim();
    var isReq = input.dataset.required === "true";
    var isValid = true;

    if (input.name === "NAME") {
      isValid = val.length >= 2 && /^[a-zA-Zа-яА-ЯёЁ\s-]+$/.test(val);
    } else if (input.name === "PHONE") {
      isValid = phoneMask
        ? phoneMask.unmaskedValue.length === 10
        : val.length >= 10;
    } else if (input.name === "EMAIL") {
      isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    } else if (input.id === "staticAgreement") {
      isValid = input.checked;
    } else {
      isValid = val.length > 0;
    }

    if (
      isReq ||
      input.name === "EMAIL" ||
      input.name === "PHONE" ||
      input.name === "NAME"
    ) {
      input.classList.toggle("valid", isValid && val.length > 0);
    } else {
      input.classList.remove("valid");
    }

    if (forceError || (val.length > 0 && !isValid)) {
      input.classList.toggle("invalid", !isValid);
    } else {
      input.classList.remove("invalid");
    }

    if (input.id === "staticAgreement") {
      input
        .closest(".checkbox-group")
        .classList.toggle("invalid", !isValid && forceError);
    }

    return isValid;
  }

  form.querySelectorAll("input, textarea").forEach(function (i) {
    i.addEventListener("input", function () {
      if (this.name === "NAME")
        this.value = this.value.replace(/[^a-zA-Zа-яА-ЯёЁ\s-]/g, "");
      validateField(this, false);
    });
    if (i.type === "checkbox")
      i.addEventListener("change", function () {
        validateField(this, true);
      });
  });

  form.onsubmit = function (e) {
    e.preventDefault();
    var isFormValid = true;
    form
      .querySelectorAll("[data-required='true'], #staticAgreement")
      .forEach(function (el) {
        if (!validateField(el, true)) isFormValid = false;
      });

    if (isFormValid) {
      var btn = form.querySelector(".submit-btn");
      btn.disabled = true;
      btn.textContent = "Lorem ipsum...";

      var formData = new FormData(form);
      attachedFiles.forEach(function (f) {
        formData.append("FILES[]", f);
      });
      formData.append("action", "send_consultation_form");

      fetch("/wp-admin/admin-ajax.php", { method: "POST", body: formData })
        .then(function (res) {
          return res.json();
        })
        .then(function () {
          formState.style.display = "none";
          successState.style.display = "block";
        })
        .catch(function () {
          alert("Lorem ipsum dolor sit amet.");
          btn.disabled = false;
          btn.textContent = "Lorem ipsum";
        });
    }
  };

  function resetStaticForm() {
    form.reset();
    attachedFiles = [];
    if (fileListContainer) fileListContainer.innerHTML = "";

    var submitBtn = form.querySelector(".submit-btn");
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Lorem ipsum"; 
    }

    form.querySelectorAll("input, textarea").forEach(function (i) {
      i.classList.remove("valid", "invalid");
    });

    var group = form.querySelector(".checkbox-group");
    if (group) group.classList.remove("invalid");

    successState.style.display = "none";
    formState.style.display = "block";

    if (swipeHandle) {
      swipeHandle.style.transition = "left 0.3s ease"; 
      swipeHandle.style.left = "6px";
      if (swipeContainer) swipeContainer.classList.remove("is-dragging");
    }
  }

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

      var max = swipeContainer.offsetWidth - swipeHandle.offsetWidth - 6;

      if (x < 6) x = 6;
      if (x >= max) {
        x = max;
        isDragging = false;
        resetStaticForm(); 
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
