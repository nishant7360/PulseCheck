import { isPublicIp } from "../security/ip-validation";

const addresses = [
  "8.8.8.8",
  "1.1.1.1",
  "127.0.0.1",
  "192.168.1.1",
  "10.0.0.1",
  "172.16.0.1",
  "::1",
  "invalid-ip",
];

for (const address of addresses) {
  console.log(address, isPublicIp(address));
}
