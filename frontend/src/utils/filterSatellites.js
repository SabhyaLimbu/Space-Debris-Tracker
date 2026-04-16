export function filterSatellites(satellites, searchText, selectedTypes) {
  return satellites.filter((sat) => {

    const matchesSearch =
      sat.name?.toLowerCase().includes(searchText.toLowerCase()) ||
      sat.norad_id?.toString().includes(searchText);
    
    const matchesType =
        (selectedTypes.active && sat.object_type === "SATELLITE") ||
        (selectedTypes.debris && sat.object_type === "DEBRIS") ||
        (selectedTypes.rocket && sat.object_type === "ROCKET BODY") ||
        (selectedTypes.unknown && !sat.object_type);

    return matchesSearch && matchesType;
  });
}