

CreatorCard { 
  title string<trim|lengthBetween:3,100>
  description? string<trim|maxLength:500>
  slug? string<trim|lengthBetween:5,50>
  creator_reference string<trim|length:20>
  links[]? {
		title string<trim|lengthBetween:1,100>
		url string
	}
  service_rates? {
	currency string(NGN|USD|GBP|GHS)
	rates[] {
			name string<trim|lengthBetween:3,100>
			description string<trim|maxLength:250>
			amount number<min:1>
		}
  }
  status string(draft|published)
  access_type? string(public|private)
  access_code? string<trim|length:6>
  created number 
  updated number
  deleted number
}