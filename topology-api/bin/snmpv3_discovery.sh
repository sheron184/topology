#!/bin/bash

# Check if the required parameters are provided
if [ $# -lt 6 ]; then
  echo "Usage: $0 <target_ip> <snmp_user> <auth_password> <auth_protocol> <priv_password> <priv_protocol>"
  exit 1
fi

TARGET_IP=$1
SNMP_USER=$2
AUTH_PASSWORD=$3
AUTH_PROTOCOL=$4
PRIV_PASSWORD=$5
PRIV_PROTOCOL=$6

# Initialize an empty JSON array
json_output="["

# Get Interface Descriptions and IP Addresses using SNMPv3
interfaces=$(snmpwalk -v3 -u "$SNMP_USER" -l authPriv -a "$AUTH_PROTOCOL" -A "$AUTH_PASSWORD" -x "$PRIV_PROTOCOL" -X "$PRIV_PASSWORD" "$TARGET_IP" IF-MIB::ifDescr 2>/dev/null)
ip_addresses=$(snmpwalk -v3 -u "$SNMP_USER" -l authPriv -a "$AUTH_PROTOCOL" -A "$AUTH_PASSWORD" -x "$PRIV_PROTOCOL" -X "$PRIV_PASSWORD" "$TARGET_IP" IP-MIB::ipAdEntAddr 2>/dev/null)

# Check if snmpwalk commands were successful
if [ -z "$interfaces" ]; then
  echo "Failed to retrieve interfaces from $TARGET_IP"
  exit 1
fi

if [ -z "$ip_addresses" ]; then
  echo "Failed to retrieve IP addresses from $TARGET_IP"
  exit 1
fi

# Clean the output using sed and convert interfaces and ip_addresses into arrays
IFS=$'\n' read -r -d '' -a interface_array <<< "$(echo "$interfaces" | sed 's/IF-MIB::ifDescr\.[0-9]* = STRING: //g')"
IFS=$'\n' read -r -d '' -a ip_address_array <<< "$(echo "$ip_addresses" | sed 's/IP-MIB::ipAdEntAddr\.[0-9\.]* = IpAddress: //g')"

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
# ./snmpv3_discovery.sh 192.168.62.20 admin Sipmon123 SHA Sanfran123 AES
# ./snmpv3_discovery.sh 192.168.62.20 admin AuthPassword AuthProtocol PRIVPassword PrivProtocol