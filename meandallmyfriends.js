const fs = require("fs");
const { execSync } = require("child_process");
const https = require("https");

function getUser(id) {
    return new Promise((resolve, reject) => {
        const url = `https://api.github.com/user/${id}`;

        https.get(
            url,
            {
                headers: {
                    "User-Agent": "meandallmyfriends"
                }
            },
            res => {
                let body = "";

                res.on("data", chunk => body += chunk);

                res.on("end", () => {
                    if (res.statusCode !== 200) {
                        return reject(new Error(`HTTP ${res.statusCode}`));
                    }

                    try {
                        const json = JSON.parse(body);

                        resolve({
                            name: json.login,
                            email: `${id}+${json.login}@users.noreply.github.com`
                        });
                    } catch (err) {
                        reject(err);
                    }
                });
            }
        ).on("error", reject);
    });
}

(async () => {
    let i = 1;
    while(true){
        try{
            const user = await getUser(i);
            const cmd = `git -c user.name="${user.name}" -c user.email="${user.email}" commit -m "Hi ${user.name} was here"`;
            fs.appendFileSync("README.md", `Hi ${user.name} was here\n`);
            execSync("git add README.md");
            execSync(cmd);
            i++;
        }catch(e){i++;}
    }
})();
