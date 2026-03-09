## Stories

- [ ] Users can share pubic decks with other
  - [ ] There should be a share button for public decks
  - [ ] Public deck can be opened without any login
  - [ ] Add public authorization to API, allow only public decks to be viewed
- [ ] Users can create deck
  - [ ] As a logged in user, I should be able to create deck
  - [x] Add authorization to API
  - [ ] Build UI and link with APIs
- [ ] Users can update deck
  - [ ] As a logged in user, I should be able to update deck
  - [x] Add authorization to API
  - [ ] Build UI and link with APIs
- [ ] Users can delete deck
  - [ ] As a logged in user, I should be able to delete deck
  - [x] Add authorization to API
  - [ ] Build UI and link with APIs
- [ ] Users can add cards to deck
  - [ ] As a logged in user, I should be able to add card to my deck
  - [x] Add authorization to API, allow only user to add if they own the deck
  - [ ] Build UI and link with APIs
- [ ] Users can modify a card (update, delete)
  - [ ] As a logged in user, I should be able to modify cards in my private public decks
  - [x] Add authorization to API, allow only to modify if user owns the deck
  - [ ] Build UI and link with APIs
- [ ] Users can login and view their public and personal decks
  - [ ] Create login page
  - [ ] Handle state with auth provider in frontend
  - [ ] Handle all the places where login buttons are shown based on state

## Future scope

- [ ] Users can delete deck (only private, if they delete public deck the deck will not be linked to user, but it will be available for public)
