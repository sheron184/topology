#!/bin/bash

# Check if the target IP is provided
if [ -z "$1" ]; then
  echo "Usage: $0 <target_ip>"
  exit 1
fi

TARGET_IP=$1

# Initialize an empty JSON array
json_output="["

# Get Interface Descriptions and IP Addresses
interfaces=$(snmpwalk -v2c -c public "$TARGET_IP" IF-MIB::ifDescr | sed 's/IF-MIB::ifDescr\.[0-9]* = STRING: //g')
ip_addresses=$(snmpwalk -v2c -c public "$TARGET_IP" IP-MIB::ipAdEntAddr | sed 's/IP-MIB::ipAdEntAddr\.[0-9\.]* = IpAddress: //g')

# Convert interfaces and ip_addresses into arrays
IFS=$'\n' read -r -d '' -a interface_array <<< "$interfaces"
IFS=$'\n' read -r -d '' -a ip_address_array <<< "$ip_addresses"

# Loop through the interfaces and IP addresses to create the output
for i in "${!interface_array[@]}"; do
  # Check if the interface has a corresponding IP address
  if [ -n "${ip_address_array[$i]}" ]; then
    if [ "$i" -ne 0 ]; then
      json_output+=", "
    fi
    json_output+="{\"interface\": \"${interface_array[$i]}\", \"address\": \"${ip_address_array[$i]}\"}"
  else
    if [ "$i" -ne 0 ]; then
      json_output+=", "
    fi
    json_output+="{\"interface\": \"${interface_array[$i]}\", \"address\": null}"
  fi
done

# Close the JSON array
json_output+="]"

# Output the JSON
echo "$json_output"

# Example usage:
# ./snmpv2_discovery.sh 192.168.62.20