
GetCreatorCardRequest {
  path /creator-cards
  method GET

  param {
    slug string<trim|lengthBetween:5,50>
    


  }

  query{
	access_code? string<trim|length:6>
  }

  response.ok {
    http.code 201
    status successful
    message "Retrieved creator card successfully"


    data {
      creator_card {
        id string<length:26>
        title string
        description? string
        slug string
        creator_reference string

        links[] {
          title string
          url string
        }

        service_rates? {
          currency string

          rates[] {
            name string
            description string
            amount number
          }
        }

        status string
        access_type string
        created number
        updated number
		deleted number
      }
    }


  }

  response.error {
    http.code 400
    status error
    message "Validation failed"
    errors {
      code string
    }


  }
}
