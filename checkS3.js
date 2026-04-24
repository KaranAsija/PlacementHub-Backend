require("dotenv").config();
const { S3Client, ListBucketsCommand, GetBucketLocationCommand } = require("@aws-sdk/client-s3");

const s3 = new S3Client({
    region: "us-east-1",
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY,
        secretAccessKey: process.env.AWS_SECRET_KEY,
    },
});

async function checkBuckets() {
    try {
        const data = await s3.send(new ListBucketsCommand({}));
        console.log("Your Buckets:");
        for (const bucket of data.Buckets) {
            if (bucket.Name.includes("placement")) {
                try {
                    const locData = await s3.send(new GetBucketLocationCommand({ Bucket: bucket.Name }));
                    console.log(`- ${bucket.Name} (Region: ${locData.LocationConstraint || "us-east-1"})`);
                } catch (err) {
                    console.log(`- ${bucket.Name} (Region: Unknown - ${err.message})`);
                }
            }
        }
    } catch (error) {
        console.error("Error listing buckets:", error.message);
    }
}

checkBuckets();
