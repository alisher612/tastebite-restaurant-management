const bcrypt = require("bcrypt");

const hash = "$2b$10$hw0zkbCcQpLnQanByXg2HupFP4LKUrGsNZHGM4umP3b.YxAKnBcMS";

bcrypt.compare("Admin@123", hash).then(result => {
    console.log(result);
});