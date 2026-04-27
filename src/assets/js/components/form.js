import { successSubmitForm } from "../scripts/forms/validation";
import { allForms } from "../scripts/variables";

/* 
  ================================================
	  
  Отправка форм
	
  ================================================
*/

export function form() {
  allForms.forEach((form) => {
    const action = (form.getAttribute("action") || "").trim();

    if (form.classList.contains("wpcf7-form") || (action !== "" && action !== "mail.php" && action !== "/mail.php")) {
      return;
    }

    if (!form.hasAttribute("enctype")) {
      form.setAttribute("enctype", "multipart/form-data");
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      form.classList.add("sending");

      try {
        const formData = new FormData(form);

        const mailResponse = await fetch("/mail.php", {
          method: "POST",
          body: formData,
        });

        if (mailResponse.ok) {
          successSubmitForm(form);
        } else {
          console.error("Ошибка при отправке:", {
            mail: mailResponse,
          });
        }

        form.reset();
      } catch (err) {
        console.error("Ошибка сети:", err);
      } finally {
        form.classList.remove("sending");
      }
    });
  });
}
