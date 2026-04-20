function MakeRandomEmail(){
  const chars = "qwertzuiopasdfghjklyxcvbnm";
  let res = ""
  for (let index = 0; index < 10; index++) {
    let TargetIndex = Math.floor(Math.random() * chars.length) - 1
    if (TargetIndex < 0) {
      TargetIndex == 0
    }
    res += chars[TargetIndex]
  }
  res += "@rnd.c"
  return res;
}


const email = MakeRandomEmail();
const pwd = "abc"
const username = "abc"

describe("Test the login process", () => {
  it("Step 1: Register a new account: name, coursecreatenumber, email, pwd, pwdconfirm should exist, take up values and registration should redirect to login,error should NOT be visible, success should be visible", () => {
    cy.visit("/registration")
    cy.get('[data-cy="register-input-name"]').should("exist").type(username)
    //cy.get('[data-cy="register-input-coursecreatenumber"]').should("exist").type("16")
    cy.get('[data-cy="register-input-email"]').should("exist").type(email)
    cy.get('[data-cy="register-input-pwd"]').should("exist").type(pwd)
    cy.get('[data-cy="register-input-pwdconfirm"]').should("exist").type(pwd)
    cy.get('[data-cy="register-btn-submit"]').should("exist").click();
  
    cy.get('[data-cy="register-p-success"]').should("exist")
    cy.get('[data-cy="register-p-error"]').should("not.exist")

    cy.location("pathname").should("eq", "/login");
  });
  it("Step 2: Login with the new account: feed the registration values into the login, error should NOT be visible, success should be visible and then redirect to main page, on main page username should be visible", () => {
    cy.visit("/login")
    cy.get('[data-cy="login-input-email"]').should("exist").type(email)
    cy.get('[data-cy="login-input-pwd"]').should("exist").type(pwd)
    cy.get('[data-cy="login-button-submit"]').should("exist").click()

    cy.get('[data-cy="login-p-error"]').should("have.text","");

    cy.location("pathname").should("eq","/")
    cy.get('[data-cy="navbar-span-username"]').should("have.text",username)
    
  });
})